from fastapi import APIRouter, UploadFile, File, HTTPException, Form, BackgroundTasks
from fastapi.responses import JSONResponse
import os
import hashlib
import time
import shutil
from typing import Optional

router = APIRouter()


# Helper functions local to this router
def get_faiss_path(pdf_name: str):
    hash_name = hashlib.md5(pdf_name.encode()).hexdigest()
    return os.path.join("faiss_indexes", f"faiss_index_{hash_name}")


@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    # Save uploaded PDF under a unique, sanitized name
    try:
        os.makedirs("uploads", exist_ok=True)
        os.makedirs("faiss_indexes", exist_ok=True)

        # Create a unique temp file in uploads directory to avoid collisions/locks
        import tempfile
        import time, random
        suffix = os.path.splitext(file.filename)[1] or ".pdf"
        prefix = f"doc_{int(time.time())}_{random.randint(1000,9999)}_"
        tf = tempfile.NamedTemporaryFile(delete=False, dir="uploads", prefix=prefix, suffix=suffix)
        pdf_path = tf.name
        # write bytes
        content = await file.read()
        tf.write(content)
        tf.flush()
        tf.close()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {e}")

    def build_index_task(pdf_path: str, faiss_path: str):
        # This runs in background. Exceptions will not propagate to request.
        try:
            from PyPDF2 import PdfReader
            from langchain.text_splitter import RecursiveCharacterTextSplitter
            from langchain.embeddings import HuggingFaceEmbeddings
            from langchain.vectorstores import FAISS

            reader = PdfReader(pdf_path)
            text = "".join([p.extract_text() or "" for p in reader.pages])
            splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
            chunks = splitter.split_text(text)
            embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
            vector_store = FAISS.from_texts(chunks, embedding=embeddings)
            vector_store.save_local(faiss_path)
        except Exception:
            # In background we silently fail; status endpoint will remain false
            return

    # Determine faiss path based on saved filename
    faiss_path = get_faiss_path(os.path.basename(pdf_path))

    # If index already exists, skip re-creation
    if os.path.exists(faiss_path):
        return {"uploaded": True, "index_created": True, "faiss_path": faiss_path}

    # Try to build vector store - fail gracefully if required libraries are missing
    try:
        from PyPDF2 import PdfReader
        from langchain.text_splitter import RecursiveCharacterTextSplitter
        from langchain.embeddings import HuggingFaceEmbeddings
        from langchain.vectorstores import FAISS

        # Extract text
        reader = PdfReader(pdf_path)
        text = "".join([p.extract_text() or "" for p in reader.pages])

        # Split and embed
        splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
        chunks = splitter.split_text(text)
        embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
        vector_store = FAISS.from_texts(chunks, embedding=embeddings)

        # Save
        vector_store.save_local(faiss_path)

        return {"uploaded": True, "index_created": True, "faiss_path": faiss_path}

    except Exception as e:
        # If any ML dependency fails we still return success for upload but with warning
        return JSONResponse(status_code=200, content={
            "uploaded": True,
            "index_created": False,
            "warning": f"Could not create FAISS index: {str(e)}"
        })

    # Start background indexing task and return immediately
    background_tasks.add_task(build_index_task, pdf_path, faiss_path)
    return {"uploaded": True, "index_created": False, "stored_name": os.path.basename(pdf_path), "task_started": True}


@router.get("/ping")
async def ping():
    return {"ok": True}


@router.post("/query")
async def query_document(pdf_name: str = Form(...), question: str = Form(...)):
    # Load vector store and run a retrieval QA chain
    faiss_path = get_faiss_path(pdf_name)
    if not os.path.exists(faiss_path):
        raise HTTPException(status_code=404, detail="FAISS index not found. Upload first.")

    try:
        from langchain.embeddings import HuggingFaceEmbeddings
        from langchain.vectorstores import FAISS
        from langchain.chains import RetrievalQA
        from langchain.chains.question_answering import load_qa_chain
        from langchain.llms import Ollama

        embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
        vector_store = FAISS.load_local(faiss_path, embeddings, allow_dangerous_deserialization=True)
        retriever = vector_store.as_retriever()
        llm = Ollama(model="llama3.2")
        qa_chain_doc = load_qa_chain(llm, chain_type="stuff")
        qa_chain = RetrievalQA(retriever=retriever, combine_documents_chain=qa_chain_doc)
        answer = qa_chain.run(question)
        return {"answer": answer}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to answer question: {e}")


@router.options("/query")
async def query_options():
    # Explicitly accept OPTIONS to help some preflight scenarios
    return JSONResponse(status_code=200, content={"detail": "ok"})


@router.get('/status')
async def qa_status(pdf_name: Optional[str] = None):
    if not pdf_name:
        raise HTTPException(status_code=400, detail='pdf_name is required')
    faiss_path = get_faiss_path(pdf_name)
    exists = os.path.exists(faiss_path)
    return {"index_created": bool(exists)}
