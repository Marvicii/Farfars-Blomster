import { useEffect, useState, useRef } from "react";
import { API_BASE_URL } from "../services/api";
import spiraling_vera from "../assets/images/spiraling_vera.jpg";
import Image from "next/image";
import {
  backgroundColors,
  interactable,
  decorationColors,
  text,
} from "../assets/styles/variables";

export default function FacebookDisplay() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [facebookUrl, setFacebookUrl] = useState("");
  const containerRef = useRef(null);

  useEffect(() => {
    // Load Facebook URL from sessionStorage
    try {
      const socialMediasData = sessionStorage.getItem("socialMedias");
      if (socialMediasData && socialMediasData !== "undefined") {
        const parsed = JSON.parse(socialMediasData);
        if (Array.isArray(parsed) && parsed[0]) {
          setFacebookUrl(parsed[0]);
        }
      }
    } catch (err) {
      console.warn("Failed to load Facebook URL", err);
    }
  }, []);

  useEffect(() => {
    // Intersection observer for lazy loading
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
        }
      },
      { rootMargin: "200px" }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const fetchPosts = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${API_BASE_URL}/api/store-information/facebook-posts`
        );
        const data = await response.json();

        if (data.success) {
          setPosts(data.posts);
        } else {
          setError("Kunne ikke hente opslag");
        }
      } catch (err) {
        console.error("Error fetching Facebook posts:", err);
        setError("Kunne ikke hente Facebook opslag");
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [isVisible]);

  // Don't render anything if there's an error
  if (error) return null;

  return (
    <section ref={containerRef} id='facebook-display'>
      <div className='facebook-header'>
        <h2>Vi er mest aktive på facebook</h2>
        <p>
          Vil du holde dig opdateret på tilbud eller tidsændringer, kan du følge
          os på facebook
        </p>
      </div>

      {loading ? (
        <>
          <article className='skeleton-post'>
            <div className='skeleton-text'></div>
            <div className='skeleton-text short'></div>
            <div className='skeleton-image'></div>
          </article>
          <article className='skeleton-post'>
            <div className='skeleton-text'></div>
            <div className='skeleton-text short'></div>
            <div className='skeleton-image'></div>
          </article>
        </>
      ) : (
        <>
          <div className='posts-container'>
            {posts.map((post) => (
              <article key={post.id} className='post-card'>
                {post.picture && (
                  <img src={post.picture} alt='Facebook opslag' />
                )}
                {post.message && (
                  <p>
                    {post.message.length > 200
                      ? post.message.substring(0, 200) + "..."
                      : post.message}
                  </p>
                )}
                <small>
                  {new Date(post.createdTime).toLocaleDateString("da-DK", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </small>
              </article>
            ))}
          </div>

          {facebookUrl && (
            <a
              href={facebookUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='facebook-button'
            >
              <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 640'>
                <path d='M576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 440 146.7 540.8 258.2 568.5L258.2 398.2L205.4 398.2L205.4 320L258.2 320L258.2 286.3C258.2 199.2 297.6 158.8 383.2 158.8C399.4 158.8 427.4 162 438.9 165.2L438.9 236C432.9 235.4 422.4 235 409.3 235C367.3 235 351.1 250.9 351.1 292.2L351.1 320L434.7 320L420.3 398.2L351 398.2L351 574.1C477.8 558.8 576 450.9 576 320z' />
              </svg>
              Følg os på Facebook
            </a>
          )}

          <Image
            src={spiraling_vera}
            alt='grøn plante tæt på'
            loading='lazy'
            id='facebook-bg-image'
          />
        </>
      )}

      <style jsx>{`
        #facebook-display {
          padding: 0 10vw 2rem 10vw;
          overflow: hidden;
          position: relative;
          background-color: ${isVisible
            ? backgroundColors.LightBackground
            : "transparent"};
        }
        #facebook-bg-image {
          position: absolute;
          top: 0;
          right: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          filter: brightness(1.2) blur(0.25rem) opacity(0.5) grayscale(50%);
          transform: scale(1.1);
        }
        .facebook-header {
          text-align: center;
          width: 60%;
          margin: 0 auto;
          z-index: 2;
          position: relative;
          margin-bottom: 2rem;
          background-color: rgba(255, 255, 255, 0.8);
          padding: 3rem 5rem 1rem 5rem;
          border-radius: 0 0 0.5rem 0.5rem;
        }
        .facebook-header h2 {
          font-size: ${text.subheadingtext};
        }

        .posts-container {
          display: flex;
          flex-wrap: nowrap;
          justify-content: center;
          flex-direction: row;
          gap: 2rem;
          max-width: 100%;
          margin: 0 auto;
          position: relative;
          z-index: 2;
        }
        .post-card {
          background-color: ${backgroundColors.LightBackground};
          width: calc(50% - 1.5rem);
          overflow: hidden;
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.2);
          border-radius: 0.35rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          padding: 1rem;
        }
        .post-card img {
          width: 100%;
          height: auto;
          object-fit: cover;
          object-position: center;
          border-radius: 0.25rem;
          max-height: 30vh;
        }

        .facebook-button {
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          padding: 0.75rem 3rem;
          margin: 2rem auto 0 auto;
          max-height: 3rem;
          gap: 0.5rem;
          width: fit-content;
          border-radius: 50000px;
          z-index: 3;
          background-color: ${interactable.btn_main};
          font-weight: 600;
          transition: 250ms ease;
        }
        .facebook-button:hover {
          background-color: ${interactable.btn_hover};
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.25);
          transform: translateY(-0.1rem) scale(1.02);
          color: ${text.altTextColors};
          fill: ${text.altTextColors};
        }
        .facebook-button svg {
          height: 2.5rem;
          width: 2.5rem;
        }
        /* Tablet: min-width 641px and max-width 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          #facebook-display {
            padding: 0 5vw 2rem 5vw;
          }
          .facebook-header {
            width: 80%;
            padding: 2rem 3rem 1rem 3rem;
          }
        }
        /* Mobile: max-width 640px */
        @media (max-width: 640px) {
          #facebook-display {
            padding: 0 5vw 2rem 5vw;
          }
          .facebook-header {
            width: 100%;
            padding: 2rem 3rem 1rem 3rem;
          }
          .posts-container {
            flex-direction: column;
            align-items: center;
          }
          .post-card {
            width: 90%;
          }
        }
      `}</style>
    </section>
  );
}
