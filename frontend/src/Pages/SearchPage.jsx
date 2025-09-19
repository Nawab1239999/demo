import React, { useState, useEffect, useCallback, useMemo } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import "../index.css";

// 🔄 Debounce utility
const debounce = (func, delay) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), delay);
  };
};

const SearchBar = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedVideoId, setSelectedVideoId] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const cache = useMemo(() => new Map(), []);

  const handleChannelClick = (channelId) => {
    navigate(`/user/channel/${channelId}`);
  };

  const fetchSearchResults = async (searchQuery) => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError("");
    setResults([]);
    setSelectedVideoId(null);

    if (cache.has(searchQuery)) {
      setResults(cache.get(searchQuery));
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(
        "https://youtube-search-and-download.p.rapidapi.com/search",
        {
          params: {
            query: `${searchQuery} education`,
            maxResults: 100,
          },
          headers: {
            "X-RapidAPI-Key":
              "e2a3f325d8msh6e106a9308f8f5ap1ef01djsn90dc45cbffd8",
            "X-RapidAPI-Host": "youtube-search-and-download.p.rapidapi.com",
          },
        }
      );

      const allResults = response.data.contents || [];

      const educationalResults = allResults.filter((item) => {
        const video = item?.video;
        if (!video) return false;

        const title = video.title?.toLowerCase() || "";
        const channel = video.channelName?.toLowerCase() || "";
        const keywords = [
          "education",
          "tutorial",
          "learn",
          "lesson",
          "course",
          "school",
          "training",
        ];

        return keywords.some(
          (keyword) => title.includes(keyword) || channel.includes(keyword)
        );
      });

      if (educationalResults.length === 0) {
        setError("Topic Not Found");
      }

      cache.set(searchQuery, educationalResults);
      setResults(educationalResults);
    } catch (err) {
      console.error("Search failed:", err);
      setError("Failed to fetch results. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = useCallback(
    debounce((val) => fetchSearchResults(val), 400),
    []
  );

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);

    if (!value.trim()) {
      setResults([]);
      setError("");
      setSelectedVideoId(null);
      return;
    }

    setError("");
    debouncedSearch(value);
  };

  const handleSearchClick = () => fetchSearchResults(query);
  const handleKeyPress = (e) => e.key === "Enter" && fetchSearchResults(query);
  const handleVideoClick = (videoId) => setSelectedVideoId(videoId);
  const closeModal = () => setSelectedVideoId(null);

  useEffect(() => {
    if (selectedVideoId) {
      document.body.style.overflowY = "hidden";
    } else {
      document.body.style.overflowY = "auto";
    }

    return () => {
      document.body.style.overflowY = "auto";
    };
  }, [selectedVideoId]);

  return (
    <div style={{ maxWidth: "1200px", margin: "auto" }} className="relative">
      {/* Search Box */}
      <div
        className="overflow-hidden sticky top-0 z-50"
        style={{
          top: "-8px",
          left: 0,
          position: "sticky",
          zIndex: "500",
        }}
      >
        <div className="bg-white sticky top-0 z-10">
          <div
            style={{
              display: "flex",
              gap: "10px",
              marginBottom: "10px",
              maxWidth: "50%",
              padding: "5px",
            }}
            className="m-auto"
          >
            <input
              type="text"
              placeholder="Search Topic..."
              value={query}
              name="searchTopic"
              onChange={handleInputChange}
              onKeyDown={handleKeyPress}
              className="flex-1 items-center p-3 text-md rounded-full border"
            />
            <button
              onClick={handleSearchClick}
              style={{
                backgroundColor: "#1b84fa",
                borderRadius: "50px",
                padding: "5px",
              }}
              className="text-sm cursor-pointer text-[#fff] border-none rounded-full"
            >
              <Search className="w-10 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Show placeholder message when query is empty */}
      {!query.trim() && !loading && !error && results.length === 0 && (
        <div
          style={{
            color: "gray",
            textAlign: "center",
            marginTop: "50px",
            fontSize: "24px",
            fontWeight: "bold",
          }}
        >
          <div className="relative w-[60%]">
          <Search className="absolute w-[27vw] h-auto left-1/2 text-gray-200" />
          <div className="relative top-[10vw] left-[12.5vw] text-gray-300 text-[2vw]">
            Search Your
            <br /> Topic
          </div>
          </div>
        </div>
      )}

      {/* Loading skeletons */}
      {loading && (
        <div
          style={{
            marginBottom: "15px",
            textAlign: "center",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "20px",
            marginTop: "20px",
          }}
        >
          {Array.from({ length: 9 }).map((_, index) => (
            <div
              key={index}
              className="mx-auto h-[250px] w-full max-w-sm rounded-md border border-gray-200 p-4 mb-4"
            >
              <div className="h-[140px] bg-gray-200 rounded mb-2"></div>
              <div className="flex animate-pulse space-x-4">
                <div className="size-10 rounded-full bg-gray-200"></div>
                <div className="flex-1 space-y-6 py-1">
                  <div className="h-2 rounded bg-gray-200"></div>
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="col-span-2 h-2 rounded bg-gray-200"></div>
                      <div className="col-span-1 h-2 rounded bg-gray-200"></div>
                    </div>
                    <div className="h-2 rounded bg-gray-200"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <p
          style={{
            color: "rgb(184 200 219)",
            textAlign: "center",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "50vh",
            fontSize: "60px",
            fontWeight: "bold",
          }}
        >
          {error}
        </p>
      )}

      {/* Results Grid */}
      <div className="h-[80%]">
        <div
          style={{
            height: "90%",
            padding: "10px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "20px",
            marginTop: "20px",
            overflow: "hidden",
          }}
        >
          {results.map((item, index) => {
            const video = item?.video;
            if (!video) return null;

            return (
              <div
                key={index}
                onClick={() => handleVideoClick(video.videoId)}
                style={{
                  cursor: "pointer",
                  borderRadius: "10px",
                  overflow: "hidden",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                  backgroundColor: "#fff",
                  transition: "transform 0.2s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.transform = "scale(1.03)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.transform = "scale(1)")
                }
              >
                <img
                  src={video.thumbnails?.[0]?.url || ""}
                  alt={video.title}
                  style={{ width: "100%", height: "140px", objectFit: "cover" }}
                />
                <div style={{ padding: "10px" }}>
                  <p
                    style={{
                      fontWeight: "bold",
                      fontSize: "14px",
                      margin: "0 0 8px",
                    }}
                  >
                    {video.title}
                  </p>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    {video.channelThumbnail?.[0]?.url && (
                      <img
                        src={video.channelThumbnail[0].url}
                        alt={video.channelName}
                        width="28"
                        height="28"
                        style={{
                          borderRadius: "50%",
                          cursor: "pointer",
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleChannelClick(video.channelId);
                        }}
                      />
                    )}
                    <span
                      style={{
                        fontSize: "13px",
                        color: "#555",
                        cursor: "pointer",
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleChannelClick(video.channelId);
                      }}
                    >
                      {video.channelName}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Video Modal */}
      {selectedVideoId && (
        <div
          onClick={closeModal}
          style={{
            position: "fixed",
            top: "10%",
            left: "16%",
            bottom: 0,
            width: "90vw",
            height: "100vh",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            backdropFilter: "blur(8px)",
            zIndex: "500",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              width: "90%",
              maxWidth: "800px",
              backgroundColor: "#000",
              borderRadius: "8px",
              overflow: "hidden",
              boxShadow: "0 0 20px rgba(0, 0, 0, 0.5)",
            }}
          >
            <button
              onClick={closeModal}
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                background: "transparent",
                border: "none",
                color: "#fff",
                fontSize: "24px",
                cursor: "pointer",
              }}
            >
              &times;
            </button>

            <iframe
              width="100%"
              height="450"
              src={`https://www.youtube.com/embed/${selectedVideoId}?autoplay=1`}
              title="YouTube video player"
              frameBorder="0"
              allow="autoplay; encrypted-media"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
