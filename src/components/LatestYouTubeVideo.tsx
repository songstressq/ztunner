import { useState, useEffect } from "react";

const WORKER_URL = "https://ztunner-tools.jmurillo261.workers.dev";

const REFRESH_INTERVAL = 60 * 60 * 1000;

interface VideoData {
  videoId: string;
  title: string;
  publishedAt: string;
  url: string;
}

export default function LatestYouTubeVideo() {
  const [video, setVideo] = useState<VideoData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchLatestVideo() {
      try {
        const response = await fetch(WORKER_URL, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Worker respondió con estado ${response.status}`);
        }

        const data: VideoData = await response.json();

        if (!data.videoId) {
          throw new Error("El Worker no devolvió un videoId válido");
        }

        if (isMounted) {
          setVideo(data);
          setError(null);
        }
      } catch (err) {
        console.error("Error al cargar el último video de YouTube:", err);

        if (isMounted) {
          setError("No se pudo cargar el último video de YouTube.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchLatestVideo();

    const interval = setInterval(fetchLatestVideo, REFRESH_INTERVAL);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  if (loading) {
    return (
      <p className="home_content-trailer_loading">
        Cargando el último video...
      </p>
    );
  }

  if (error || !video) {
    return <p className="home_content-trailer_error">{error}</p>;
  }

  return (
    <div className="home_content-trailer_container">
      <iframe
        key={video.videoId}
        width="100%"
        className="home_content-trailer_video"
        src={`https://www.youtube-nocookie.com/embed/${video.videoId}?hl=en&rel=0&modestbranding=1`}
        title={video.title}
        loading="lazy"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
