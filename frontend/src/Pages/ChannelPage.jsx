import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const ChannelPage = () => {
    const { channelId } = useParams();
    const [channelInfo, setChannelInfo] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchChannelInfo = async () => {
            try {
                const response = await axios.get(
                    'https://youtube-search-and-download.p.rapidapi.com/channel',
                    {
                        params: { id: channelId },
                        headers: {
                            'X-RapidAPI-Key': 'e2a3f325d8msh6e106a9308f8f5ap1ef01djsn90dc45cbffd8',
                            'X-RapidAPI-Host': 'youtube-search-and-download.p.rapidapi.com'
                        }
                    }
                );

                // Assuming response.data contains fields like:
                // avatar (array), title, description, joinDate, subscribersText, viewCount, videoCount, etc.
                setChannelInfo(response.data);
            } catch (err) {
                console.error(err);
                setError('Failed to load channel info.');
            }
        };

        fetchChannelInfo();
    }, [channelId]);

    if (error) {
        return (
            <div style={{ padding: 20, color: 'red' }}>
                {error}
            </div>
        );
    }
    if (!channelInfo) {
        return (
            <div style={{ padding: 20 }}>
                🔄 Loading channel info...
            </div>
        );
    }

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}>
            <h2>📺 Channel Page</h2>
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginTop: '20px' }}>
                {console.log(channelInfo.avatar?.[0]?.url)}
                {channelInfo.avatar?.[0]?.url && (
                    <div
                        style={{
                            width: '100px',
                            height: '100px',
                            borderRadius: '50%',
                            overflow: 'hidden',
                            flexShrink: 0,
                            border: '2px solid #ddd',
                        }}
                    >
                        <img
                            src={channelInfo.avatar[0].url}
                            alt={channelInfo.title || 'Channel Avatar'}
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                display: 'block',
                            }}
                        />
                    </div>
                )}

                <div>
                    <h3 style={{ margin: 0 }}>{channelInfo.title || 'Unknown Channel'}</h3>

                    {channelInfo.subscribersText && (
                        <p style={{ margin: '8px 0' }}>
                            <strong>Subscribers:</strong> {channelInfo.subscribersText}
                        </p>
                    )}

                    {channelInfo.viewCount && (
                        <p style={{ margin: '8px 0' }}>
                            <strong>Total Views:</strong> {channelInfo.viewCount}
                        </p>
                    )}

                    {channelInfo.videoCount && (
                        <p style={{ margin: '8px 0' }}>
                            <strong>Videos:</strong> {channelInfo.videoCount}
                        </p>
                    )}

                    {channelInfo.joinDate && (
                        <p style={{ margin: '8px 0' }}>
                            <strong>Joined:</strong> {channelInfo.joinDate}
                        </p>
                    )}

                    {channelInfo.description && (
                        <div style={{ marginTop: '12px', padding: '10px', backgroundColor: '#f9f9f9', borderRadius: '4px' }}>
                            <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                                {channelInfo.description}
                            </p>
                        </div>
                    )}

                    <a
                        href={`https://www.youtube.com/channel/${channelId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#cc0000', marginTop: '10px', display: 'inline-block' }}
                    >
                        🔗 View on YouTube
                    </a>
                </div>
            </div>
        </div>
    );
};

export default ChannelPage;
