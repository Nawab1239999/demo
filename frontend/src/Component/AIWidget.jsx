import React, { useState } from 'react';
import API from '../Services/api';
import './aiwidget.css';

const AIWidget = () => {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [uploadedFileName, setUploadedFileName] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [indexReady, setIndexReady] = useState(false);
  const [taskStarted, setTaskStarted] = useState(false);

  const toggle = () => setOpen(!open);

  const askQuestion = async () => {
    if (!question) return;
    setLoading(true);
    try {
      if (!uploadedFileName) {
        throw new Error('No file uploaded. Please upload a PDF first.')
      }
      if (!indexReady) {
        throw new Error('Indexing not ready. Please wait or re-upload to create an index.')
      }

      const form = new FormData();
      form.append('pdf_name', uploadedFileName);
      form.append('question', question);

      const res = await API.post('/qa/query', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const answer = res.data?.answer || res.data?.detail || 'No answer';
      setHistory(h => [{q: question, a: answer}, ...h]);
      setQuestion('');
    } catch (err) {
      const msg = err?.response?.data?.detail || err.message || 'Request failed';
      setHistory(h => [{q: question, a: `Error: ${msg}`}, ...h]);
    } finally {
      setLoading(false);
    }
  }

  // File upload handler
  const uploadFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await API.post('/qa/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      // Backend returns uploaded: true and faiss_path or warning
      if (res.status === 200) {
        // Use original filename as identifier for queries
        setUploadedFileName(file.name);
        const created = res.data?.index_created === true;
        setIndexReady(created);
        const started = res.data?.task_started === true || res.data?.index_created === false;
        setTaskStarted(started);
        setHistory(h => [{q: 'System', a: `Uploaded ${file.name}` + (created ? ' (index ready)' : ' (index not created)')}, ...h]);
      } else {
        setHistory(h => [{q: 'System', a: `Upload response: ${JSON.stringify(res.data)}`}, ...h]);
      }
    } catch (err) {
      const msg = err?.response?.data?.detail || err.message || 'Upload failed';
      setHistory(h => [{q: 'System', a: `Upload error: ${msg}`}, ...h]);
    } finally {
      setUploading(false);
    }
  }

  // Poll status endpoint when a background task has started
  React.useEffect(() => {
    let timer = null;
    if (taskStarted && uploadedFileName && !indexReady) {
      const check = async () => {
        try {
          const resp = await API.get('/qa/status', { params: { pdf_name: uploadedFileName } });
          if (resp.data?.index_created) {
            setIndexReady(true);
            setTaskStarted(false);
            setHistory(h => [{q: 'System', a: `Index ready for ${uploadedFileName}`}, ...h]);
          }
        } catch (e) {
          // ignore transient errors
        }
      }
      timer = setInterval(check, 2000);
      // run immediately once
      (async () => await (async ()=>{ try{ const r = await API.get('/qa/status',{params:{pdf_name:uploadedFileName}}); if(r.data?.index_created){ setIndexReady(true); setTaskStarted(false); setHistory(h=>[{q:'System', a:`Index ready for ${uploadedFileName}`}, ...h]); } }catch(e){} })())();
    }
    return () => { if (timer) clearInterval(timer); }
  }, [taskStarted, uploadedFileName, indexReady]);

  return (
    <div className={`ai-widget ${open ? 'open' : ''}`}>
      <div className="ai-header" onClick={toggle}>
        <div>AI Tutor</div>
        <div className="ai-close">{open ? '−' : '+'}</div>
      </div>
      {open && (
        <div className="ai-body">
          <div style={{padding:8, borderBottom:'1px solid #eee'}}>
            <label style={{fontSize:12, color:'#333'}}>Upload PDF for Q/A</label>
            <div style={{display:'flex', gap:8, marginTop:6}}>
              <input type="file" accept="application/pdf" onChange={(e)=>uploadFile(e.target.files[0])} />
              <div style={{fontSize:12, alignSelf:'center'}}>{uploading ? 'Uploading...' : uploadedFileName ? uploadedFileName : ''}</div>
            </div>
            <div style={{fontSize:11, color: indexReady ? 'green' : '#666', marginTop:6}}>{indexReady ? 'Index ready' : 'Index not created or pending'}</div>
          </div>
          <div className="ai-history">
            {history.length === 0 && <div className="ai-empty">Ask me anything about the uploaded PDF.</div>}
            {history.map((h, idx) => (
              <div key={idx} className="ai-qna">
                <div className="ai-q">Q: {h.q}</div>
                <div className="ai-a">A: {h.a}</div>
              </div>
            ))}
          </div>
          <div className="ai-input">
            <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Type your question..." />
            <button onClick={askQuestion} disabled={loading}>{loading ? '...' : 'Ask'}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AIWidget;
