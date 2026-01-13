/**
 * Header Component
 *
 * Navigation header with logo, menu toggle, navigation links, and cart badge.
 * Handles authentication state, mobile menu, and prevents navigation reloads
 * when already on the current page.
 */

import { useState, useEffect } from "react";
import {
  logo,
  headerFooter,
  interactable,
  text,
  decorationColors,
  errorColors,
} from "../assets/styles/variables.js";
import Link from "next/link";
import { useRouter } from "next/router";
import { API_BASE_URL } from "../services/api";
import { useCart } from "../context/CartContext";

export default function Header() {
  // State management
  const [isMenuOpen, setIsMenuOpen] = useState(false); // Mobile menu toggle
  const [user, setUser] = useState(null); // Logged in user data
  const router = useRouter();
  const { totalItems } = useCart(); // Cart item count from context

  // Toggle mobile menu open/closed
  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  // Close mobile menu on window resize (desktop view)
  useEffect(() => {
    const handleResize = () => setIsMenuOpen(false);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Update user auth state when route changes
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Close mobile menu when navigating to different page
    setIsMenuOpen(false);

    // Load user info from session storage
    try {
      const cached = sessionStorage.getItem("authUser");
      if (cached && cached !== "undefined") {
        setUser(JSON.parse(cached));
      } else {
        setUser(null);
      }
    } catch (err) {
      console.warn("Ignoring invalid authUser cache", err);
    }
  }, [router.pathname]);

  /**
   * handleLogout - Send logout request to backend and clear local auth
   */
  async function handleLogout() {
    try {
      // Call backend logout endpoint
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error("Logout failed:", err);
    }

    // Clear local auth state
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("authUser");
    }
    setUser(null);

    // Redirect to home
    router.push("/");
  }

  return (
    <>
      <header>
        <Link href={user ? "/dashboard" : "/"} id='headerLogo'>
          <p>
            Farfars
            <br />
            Blomster
          </p>
        </Link>
        <svg
          id='headerBox'
          viewBox='0 0 160 80'
          xmlns='http://www.w3.org/2000/svg'
        >
          <rect
            x='10'
            y='10'
            width='160'
            height='80'
            fill={`${headerFooter.bg_color_2}`}
            stroke='none'
          />
        </svg>
        {!isMenuOpen ? (
          <svg
            key='burger'
            id='HeaderburgerMenu'
            onClick={toggleMenu}
            xmlns='http://www.w3.org/2000/svg'
            height='24px'
            viewBox='0 -960 960 960'
            width='24px'
          >
            <path d='M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z' />
          </svg>
        ) : (
          <svg
            key='close'
            id='HeaderburgerMenu'
            onClick={toggleMenu}
            xmlns='http://www.w3.org/2000/svg'
            height='24px'
            viewBox='0 -960 960 960'
            width='24px'
          >
            <path d='m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z' />
          </svg>
        )}
        <nav
          style={{
            transform: isMenuOpen ? "translateY(0)" : "translateY(-100%)",
          }}
        >
          <Link
            href='/products'
            className={router.pathname === "/products" ? "active" : ""}
            onClick={(e) => {
              if (router.pathname === "/products") {
                e.preventDefault();
                setIsMenuOpen(false);
              }
            }}
          >
            Vores Udvalg <hr />
          </Link>
          <Link
            href='/om_os'
            className={router.pathname === "/om_os" ? "active" : ""}
            style={{ display: user ? "none" : "block" }}
            onClick={(e) => {
              if (router.pathname === "/om_os") {
                e.preventDefault();
                setIsMenuOpen(false);
              }
            }}
          >
            Om os
            <hr />
          </Link>
          <Link
            href='/kontakt_os'
            className={router.pathname === "/kontakt_os" ? "active" : ""}
            onClick={(e) => {
              if (router.pathname === "/kontakt_os") {
                e.preventDefault();
                setIsMenuOpen(false);
              }
            }}
          >
            {user ? "Kontakt info" : "Kontakt"}
            <hr />
          </Link>
          {user ? (
            <Link
              href='/orders'
              className={router.pathname === "/orders" ? "active" : ""}
              onClick={(e) => {
                if (router.pathname === "/orders") {
                  e.preventDefault();
                  setIsMenuOpen(false);
                }
              }}
            >
              Ordrer
              <hr />
            </Link>
          ) : null}
          {user ? (
            <Link
              href='/notes'
              className={router.pathname === "/notes" ? "active" : ""}
              onClick={(e) => {
                if (router.pathname === "/notes") {
                  e.preventDefault();
                  setIsMenuOpen(false);
                }
              }}
            >
              Noter
              <hr />
            </Link>
          ) : null}
          <Link
            href='/cart'
            className={router.pathname === "/cart" ? "active" : ""}
            style={{ display: user ? "none" : "inline-flex" }}
            id='cartLink'
            onClick={(e) => {
              if (router.pathname === "/cart") {
                e.preventDefault();
                setIsMenuOpen(false);
              }
            }}
          >
            <svg
              xmlns='http://www.w3.org/2000/svg'
              height='24px'
              viewBox='0 -960 960 960'
              width='24px'
            >
              <path d='M240-80q-33 0-56.5-23.5T160-160v-480q0-33 23.5-56.5T240-720h80q0-66 47-113t113-47q66 0 113 47t47 113h80q33 0 56.5 23.5T800-640v480q0 33-23.5 56.5T720-80H240Zm0-80h480v-480h-80v80q0 17-11.5 28.5T600-520q-17 0-28.5-11.5T560-560v-80H400v80q0 17-11.5 28.5T360-520q-17 0-28.5-11.5T320-560v-80h-80v480Zm160-560h160q0-33-23.5-56.5T480-800q-33 0-56.5 23.5T400-720ZM240-160v-480 480Z' />
            </svg>
            {totalItems > 0 && <span className='cartBadge'>{totalItems}</span>}
          </Link>
          {user ? (
            <>
              <button onClick={handleLogout} className='logout-btn'>
                Logout
              </button>
            </>
          ) : null}
        </nav>
        <div id='headerBGContainer'>
          <svg
            id='headerBG'
            width='1440'
            height='97'
            viewBox='0 0 1440 97'
            fill='none'
            xmlns='http://www.w3.org/2000/svg'
          >
            <path
              d='M-0.00997543 0H1440V122.671C1383.93 103.861 1325.07 97.9207 1267.02 105.391C1182.78 116.281 1104.57 148.321 1030.05 186.031C1027.71 187.201 1025.46 188.371 1023.12 189.541C880.556 262.532 735.385 343.352 572.844 390.423C383.393 445.323 185.121 434.523 -0.0999541 375.483V0H-0.00997543Z'
              fill={`${headerFooter.bg_color_3}`}
            />
            <path
              d='M1030.59 77.6705C899.366 159.301 763.555 242.372 608.304 292.502C420.563 353.162 220.132 347.222 34.1902 287.732C22.6701 284.042 11.3301 280.172 -0.100006 276.122V0H1180.71C1130.31 19.1701 1082.88 45.5403 1036.98 73.8005C1034.82 75.0605 1032.75 76.4105 1030.59 77.6705Z'
              fill={`${headerFooter.bg_color_4}`}
            />
            <path
              d='M-0.00999558 0H991.797C885.506 77.2205 772.645 148.051 643.674 194.581C471.053 256.862 283.672 261.812 108.171 213.571C71.4505 203.491 35.1803 190.891 -0.0999742 176.041V0H-0.00999558Z'
              fill={`${headerFooter.bg_color_3}`}
            />
            <path
              d='M182.241 139.321C139.761 129.781 98.0007 116.551 57.5004 99.9007C37.9703 91.8906 18.8001 82.9806 -0.010025 73.3505V0H860.936C804.326 37.5303 744.205 70.3805 679.045 96.6607C521.634 160.291 347.212 176.491 182.241 139.321Z'
              fill={`${headerFooter.bg_color_2}`}
            />
            <path
              d='M256.222 65.1605C188.451 53.8204 122.211 31.7702 61.1005 0H711.805C569.874 63.9004 409.763 90.9006 256.222 65.1605Z'
              fill={`${headerFooter.bg_color_1}`}
            />
          </svg>
        </div>
      </header>

      <style jsx>
        {`
          header {
            display: inline-flex;
            width: 100%;
            padding: 1rem 4rem 0 4rem;
            box-sizing: border-box;
            margin: 0;
            z-index: 100;
            box-shadow: 0 1rem 1rem rgba(0, 0, 0, 0.5);
            justify-content: space-between;
            align-items: center;
            position: fixed;
            top: 0;
            left: 0;
            max-height: 4.5rem;
          }
          #headerBGContainer {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 5.5rem;
            overflow: hidden;
            z-index: -2;
          }

          #headerBG {
            position: absolute;
            top: 0;
            left: 0;
            z-index: -2;
            min-width: 100vw;
            width: auto;
            height: auto;
            min-height: 5.5rem;
          }

          #headerLogo {
            position: relative;
            display: block;
            width: fit-content;
            font-size: 1.5rem;
            font-weight: 700;
            background: radial-gradient(
              circle,
              ${logo.logo_innercolor},
              ${logo.logo_outtercolor}
            );
            text-decoration: none;
            text-align: center;
            line-height: 1.2;
            transition: color 0.3s ease;
            border-radius: 50%;
            outline: 2px solid ${logo.logo_textcolor};
            margin-bottom: -0.5rem;
            margin-top: 1rem;
            box-shadow: 0 0 0.5rem rgba(0, 0, 0, 0.3);
            transition: 0.3s ease-in-out;
          }
          #headerLogo p {
            font-family: ${logo.logo_fontfamily};
            font-weight: ${logo.logo_fontweight};
            font-size: ${logo.logo_fontsize};
            height: fit-content;
            color: ${logo.logo_textcolor};
            padding: 0.8rem 1.3rem;
            width: fit-content;
            z-index: 10;
            display: block;
            margin: 0;
          }
          #headerLogo:hover {
            transform: scale(1.1);
          }

          #headerBox {
            position: absolute;
            width: auto;
            height: 7.2rem;
            top: -1rem;
            left: -5rem;
            z-index: -1;
            transition: all 0.3s ease-in-out;
          }

          nav {
            display: inline-flex;
            gap: 2rem;
            align-items: center;
            font-weight: 600;
            transition: all 0.3s ease-in-out;
          }
          nav a {
            text-decoration: none;
            color: ${text.textColors};
            transition: all 0.3s ease-in-out;
          }
          nav a.active {
            color: ${interactable.btn_hover};
            cursor: default;
            text-shadow: 0 0 0.2rem rgba(0, 0, 0, 0.3) inset;
          }
          nav a hr {
            border: transparent 0.1rem solid;
            width: 0;
            margin: 0 auto;
            transition: all 0.3s ease-in-out;
          }
          nav a:hover:not(.active) {
            color: ${interactable.btn_hover};
            transform: scale(1.1);
          }
          nav a:hover:not(.active) hr {
            border-color: ${interactable.btn_hover};
            width: 100%;
          }
          nav a svg {
            fill: ${text.textColors};
            height: 2rem;
            width: 2rem;
            margin: auto;
            transition: all 0.3s ease-in-out;
          }
          nav a.active svg {
            fill: ${decorationColors.DarkDecoration};
            cursor: default;
            text-shadow: 0 0 0.2rem rgba(0, 0, 0, 0.3) inset;
          }
          nav a:hover:not(.active) svg {
            fill: ${interactable.btn_hover};
            transform: scale(1.1);
          }

          #cartLink {
            position: relative;
          }

          .cartBadge {
            position: absolute;
            top: -0.5rem;
            right: -0.5rem;
            background-color: ${interactable.btn_main};
            color: ${text.textColors};
            border-radius: 50%;
            width: 1.5rem;
            height: 1.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.75rem;
            font-weight: 700;
          }

          @keyframes popIn {
            0% {
              opacity: 0;
              transform: scale(0);
            }
            85% {
              transform: scale(1.1);
            }
            100% {
              opacity: 1;
              transform: scale(1);
            }
          }

          #HeaderburgerMenu {
            fill: ${text.textColors};
            height: 2rem;
            width: 2rem;
            margin: auto;
            transition: all 0.3s ease-in-out;
            cursor: pointer;
            display: none;
            animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          }
          #HeaderburgerMenu:hover {
            fill: ${interactable.btn_hover};
            transform: scale(1.1);
          }

          .logout-btn {
            background-color: ${interactable.btn_main};
            color: ${text.textColors};
            border: none;
            padding: 0.5rem 1rem;
            border-radius: 500px;
            cursor: pointer;
            font-weight: 600;
            font-size: 1rem;
            box-shadow: 0 0 0.5rem rgba(0, 0, 0, 0);
            transition: all 0.3s ease-in-out;
          }
          .logout-btn:hover {
            background-color: ${errorColors.errorBackground};
            transform: scale(1.05);
            box-shadow: 0 0 0.5rem rgba(0, 0, 0, 0.3);
          }

          /* Tablet: min-width 641px and max-width 1007px */
          @media (min-width: 641px) and (max-width: 1007px) {
            header {
              max-height: 3.75rem;
              padding: 1rem 2.5rem 0 2.5rem;
            }
            #headerBGContainer {
              height: 4.75rem;
            }

            #headerBox {
              height: 6.8rem;
            }
            nav {
              transform: translateY(0) !important;
            }
          }

          /* Desktop: min-width 1008px */
          @media (min-width: 1008px) {
            nav {
              transform: translateY(0) !important;
            }
          }

          /* Mobile: max-width 640px */
          @media (max-width: 640px) {
            header {
              max-height: 3.25rem;
              padding: 1rem 2rem 0 2rem;
            }
            #headerBGContainer {
              height: 4.25rem;
            }
            #headerLogo {
              margin-bottom: -1rem;
              margin-top: 2rem;
            }
            #headerBox {
              left: -6rem;
            }
            #cartLink {
              position: relative;
              width: fit-content;
            }
            #cartLink span {
              position: absolute;
              top: -0.5rem;
              right: -0.5rem;
            }
            nav {
              position: absolute;
              display: flex;
              flex-direction: column;
              gap: 3.5rem;
              width: 100%;
              top: 0;
              transform: translateY(-100%);
              z-index: -3;
              right: 0;
              background-color: ${headerFooter.bg_color_4};
              padding: 7rem 0 2rem 0;
              align-items: center;
              font-weight: 600;
              font-size: 1.25rem;
            }
            nav a {
              text-decoration: none;
              text-align: center;
              width: 50%;
            }
            .logout-btn {
              width: 50%;
              padding: 0.75rem 1.5rem;
            }

            #HeaderburgerMenu {
              fill: ${text.textColors};
              height: 2rem;
              width: 2rem;
              margin: auto;
              transition: all 0.3s ease-in-out;
              cursor: pointer;
              display: none;
            }
            #HeaderburgerMenu:hover {
              fill: ${interactable.btn_hover};
              transform: scale(1.1);
            }
            #HeaderburgerMenu {
              height: 3rem;
              width: 2.75rem;
              margin: 0;
              display: block;
            }
          }
        `}
      </style>
    </>
  );
}
