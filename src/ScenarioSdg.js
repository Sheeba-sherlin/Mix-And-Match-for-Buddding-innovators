import React, { useState } from 'react';
import './ScenarioSdg.css';

// Import videos from assets folder
import smokingVideo from './assets/lungs.mp4';
import pollutionVideo from './assets/waste.mp4';
import garlicVideo from './assets/garlic.mp4';
import tomatoVideo from './assets/tomato.mp4';

// Import thumbnail images (you can replace these with actual images)
import smokingThumb from './assets/lungs-thumb.png';
import pollutionThumb from './assets/waste-thumb.png';
import garlicThumb from './assets/garlic-thumb.png';
import tomatoThumb from './assets/tomato-thumb.png';

const ScenarioSdg = () => {
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [completedVideos, setCompletedVideos] = useState([]);
  const videoRef = React.useRef(null);

  const videos = [
    {
      id: 1,
      title: "Smoking & Your Lungs",
      description: "See how smoking harms your lungs and breathing",
      url: smokingVideo,
      thumbnail: smokingThumb,
      sdgGoal: "Health Awareness"
    },
    {
      id: 2,
      title: "Understanding Pollution",
      description: "Learn about pollution and its effects on our planet",
      url: pollutionVideo,
      thumbnail: pollutionThumb,
      sdgGoal: "Environmental Care"
    },
    {
      id: 3,
      title: "Amazing Garlic Benefits",
      description: "Discover the healthy powers of garlic!",
      url: garlicVideo,
      thumbnail: garlicThumb,
      sdgGoal: "Healthy Living"
    },
    {
      id: 4,
      title: "Wonderful Tomatoes",
      description: "Explore why tomatoes are super good for you!",
      url: tomatoVideo,
      thumbnail: tomatoThumb,
      sdgGoal: "Nutrition Education"
    }
  ];

  const handleVideoSelect = (video) => {
    setSelectedVideo(video);
  };

  const handleVideoEnd = () => {
    if (selectedVideo && !completedVideos.includes(selectedVideo.id)) {
      setCompletedVideos([...completedVideos, selectedVideo.id]);
    }
  };

  const closeVideoModal = () => {
    setSelectedVideo(null);
  };

  return (
    <div className="sdg-container">
      <div className="sdg-wrapper">
        {/* Header */}
        <div className="sdg-header">
          <h1 className="sdg-title">🌍 Health & Nature Learning Videos 🌍</h1>
          <p className="sdg-subtitle">Watch and learn about health and our planet!</p>
        </div>

        {/* Video Grid */}
        <div className="videos-grid">
          {videos.map((video) => (
            <div
              key={video.id}
              className={`video-card ${completedVideos.includes(video.id) ? 'completed' : ''}`}
              onClick={() => handleVideoSelect(video)}
            >
              <div className="video-card-thumbnail">
                <img src={video.thumbnail} alt={video.title} className="video-thumbnail-image" />
                <div className="video-card-play-icon">▶</div>
              </div>
              <div className="video-card-content">
                <h3 className="video-card-title">{video.title}</h3>
                <p className="video-card-description">{video.description}</p>
              </div>
              {completedVideos.includes(video.id) && (
                <div className="video-card-badge">⭐</div>
              )}
            </div>
          ))}
        </div>

        {/* Completion Message */}
        {completedVideos.length === videos.length && (
          <div className="completion-message">
            <p className="completion-text">
              🎉 Amazing! You watched all the videos! 🎉
            </p>
          </div>
        )}

        {/* Video Modal */}
        {selectedVideo && (
          <div className="video-modal-overlay" onClick={closeVideoModal}>
            <div className="video-modal" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close-button" onClick={closeVideoModal}>✕</button>
              <div className="modal-video-container">
                <video
                  ref={videoRef}
                  className="modal-video-player"
                  onEnded={handleVideoEnd}
                  src={selectedVideo.url}
                  controls
                  autoPlay
                >
                  Your browser does not support the video tag.
                </video>
              </div>
              <div className="modal-video-info">
                <h2 className="modal-video-title">{selectedVideo.title}</h2>
                <p className="modal-video-description">{selectedVideo.description}</p>
                <p className="modal-video-sdg-goal">{selectedVideo.sdgGoal}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScenarioSdg;