import { useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import { API_BASE_URL } from "../services/api";
import ConfirmModal from "../compontents/confirm_modal";
import {
  backgroundColors,
  text,
  interactable,
  decorationColors,
  errorColors,
} from "../assets/styles/variables";

export default function NotesPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [editContentOriginal, setEditContentOriginal] = useState("");
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    type: null,
    noteId: null,
  });

  // Check auth
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const cached = sessionStorage.getItem("authUser");
      if (cached && cached !== "undefined") {
        setUser(JSON.parse(cached));
        setLoading(false);
        return;
      }
    } catch (err) {
      console.warn("Ignoring invalid authUser cache", err);
    }

    async function checkAuth() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          sessionStorage.setItem("authUser", JSON.stringify(data.user));
        } else {
          router.push("/login");
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, [router]);

  // Fetch notes
  useEffect(() => {
    if (!user) return;

    let isMounted = true;

    const fetchNotes = async () => {
      setFetching(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE_URL}/api/notes`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (isMounted) setNotes(Array.isArray(data) ? data : []);
      } catch (err) {
        if (isMounted) setError(err.message || "Fejl ved hentning af noter");
      } finally {
        if (isMounted) setFetching(false);
      }
    };

    fetchNotes();
    return () => {
      isMounted = false;
    };
  }, [user]);

  const showDeleteConfirm = (noteId) => {
    setConfirmModal({ open: true, type: "delete", noteId });
  };

  const handleDelete = async (noteId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/notes/${noteId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setNotes(notes.filter((n) => n.id !== noteId));
    } catch (err) {
      setError(err.message || "Fejl ved sletning");
    }
  };

  const handleEdit = (note) => {
    setEditingId(note.id);
    setEditContent(note.content);
    setEditContentOriginal(note.content);
  };

  const handleCancelEdit = () => {
    if (editContent !== editContentOriginal) {
      setConfirmModal({ open: true, type: "cancel", noteId: null });
    } else {
      setEditingId(null);
    }
  };

  const confirmCancelEdit = () => {
    setEditingId(null);
    setConfirmModal({ open: false, type: null, noteId: null });
  };

  const handleSaveEdit = async (noteId) => {
    if (!editContent.trim()) {
      setError("Noter kan ikke være tomme");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/notes`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: noteId, content: editContent }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const updated = await res.json();
      setNotes(notes.map((n) => (n.id === noteId ? updated : n)));
      setEditingId(null);
    } catch (err) {
      setError(err.message || "Fejl ved gemning");
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>Indlæser...</div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <>
      <Head>
        <title>Noter | Farfars Blomster</title>
        <meta name='robots' content='noindex, nofollow' />
      </Head>

      <section id='notesPage'>
        <div id='notesHeader'>
          <h1>Note liste</h1>
          <Link href='/dashboard' className='backBtn'>
            <span class='material-symbols-outlined'>arrow_back_ios_new</span>{" "}
            Tilbage til dashboard
          </Link>
        </div>

        <div className='notesContainer'>
          {error && <p>Fejl: {error}</p>}

          {fetching ? (
            <p>Indlæser noter...</p>
          ) : notes.length === 0 ? (
            <p>Ingen noter endnu. Opret en fra dashboard.</p>
          ) : (
            notes.map((note) => (
              <div key={note.id} className='noteCard'>
                {editingId === note.id ? (
                  <div className='noteEdit'>
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={4}
                    />
                    <div className='noteEditActions'>
                      <button
                        type='button'
                        onClick={() => handleSaveEdit(note.id)}
                        className='btnPrimary'
                      >
                        Gem
                      </button>
                      <button
                        type='button'
                        onClick={handleCancelEdit}
                        className='btnSecondary'
                      >
                        Annuller
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <strong className='noteName'>{note.userName}:</strong>
                    <hr />
                    <p className='noteContent'>"{note.content}"</p>
                    <hr />
                    <small className='noteDate'>
                      {new Date(note.updated_at).toLocaleDateString("da-DK")},{" "}
                      {new Date(note.updated_at).toLocaleTimeString("da-DK", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </small>
                    <div className='noteBtnActions'>
                      {note.user_id === user?.id && (
                        <button
                          type='button'
                          onClick={() => handleEdit(note)}
                          className='btnEdit'
                        >
                          Rediger
                        </button>
                      )}
                      {(note.user_id === user?.id ||
                        user?.role === "admin") && (
                        <button
                          type='button'
                          onClick={() => showDeleteConfirm(note.id)}
                          className='btnDelete'
                        >
                          Slet
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      <ConfirmModal
        open={confirmModal.open}
        title={
          confirmModal.type === "delete" ? "Slet note" : "Annuller redigering"
        }
        message={
          confirmModal.type === "delete"
            ? "Er du sikker på at du vil slette denne note? Dette kan ikke fortrydes."
            : "Du har ugemte ændringer. Er du sikker på at du vil annullere?"
        }
        confirmLabel={confirmModal.type === "delete" ? "Slet" : "Ja, annuller"}
        cancelLabel='Nej'
        onConfirm={() => {
          if (confirmModal.type === "delete") {
            handleDelete(confirmModal.noteId);
          } else {
            confirmCancelEdit();
          }
        }}
        onCancel={() =>
          setConfirmModal({ open: false, type: null, noteId: null })
        }
      />

      <style jsx>{`
        #notesPage {
          min-height: 100vh;
          background: ${backgroundColors.radiantBackground};
          padding: 10rem 10vw 2rem 10vw;
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        #notesHeader {
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 1rem;
          align-items: flex-end;
          background: ${backgroundColors.LightBackground};
          padding: 2rem;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          width: 100%;
          border-radius: 0.5rem;
          position: relative;
        }

        #notesHeader h1 {
          width: 100%;
          text-align: center;
          font-size: ${text.headingtext};
        }

        #notesHeader p {
          margin: auto 0;
        }

        .backBtn {
          display: inline-block;
          padding: 0.5rem 0.75rem;
          background: ${interactable.btn_main};
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 600;
          text-decoration: none;
          border-radius: 50000px;
          transition: 250ms ease;
        }

        .backBtn:hover {
          background: ${interactable.btn_hover};
          color: ${text.altTextColors};
        }

        .notesContainer {
          margin: 0 auto;
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .noteCard {
          background: ${backgroundColors.actuallyWhite};
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 0.5rem;
          padding: 1.5rem;
          width: 25vw;
          border-radius: 0.25rem;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          transition: 0.2s ease;
        }
        .noteCard hr {
          border: 1px solid ${decorationColors.DarkDecoration};
          border-radius: 0.5rem;
        }

        .noteHeader {
          margin-bottom: 0.75rem;
          padding-bottom: 0.5rem;
        }

        .noteName {
          font-size: 1.25rem;
        }

        .noteContent {
          margin: 0.5rem 0;
          line-height: 1.6;
          white-space: pre-wrap;
          word-wrap: break-word;
          font-style: italic;
          margin-left: 0.5rem;
        }

        .noteBtnActions {
          display: flex;
          gap: 0.5rem;
          flex-wrap: nowrap;
          justify-content: center;
          margin-top: 0.5rem;
        }

        .noteDate {
          grid-column: 1 / span 2;
          text-align: right;
          font-size: 0.85rem;
          font-style: italic;
        }

        .btnEdit,
        .btnDelete,
        .btnPrimary,
        .btnSecondary {
          padding: 0.5rem 2rem;
          border: none;
          width: fit-content;
          margin: 0 auto;
          border-radius: 500px;
          cursor: pointer;
          transition: 250ms ease;
        }

        .btnEdit,
        .btnPrimary {
          background: ${interactable.btn_main};
        }

        .btnEdit:hover,
        .btnPrimary:hover {
          background: ${interactable.btn_hover};
          color: ${text.altTextColors};
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
          transform: translateY(-0.1rem) scale(1.02);
        }

        .btnDelete,
        .btnSecondary {
          background: ${errorColors.errorBackground};
        }

        .btnDelete:hover,
        .btnSecondary:hover {
          background: ${errorColors.errorHover};
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
          transform: translateY(-0.1rem) scale(1.02);
        }

        .noteEdit {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .noteEdit textarea {
          width: 100%;
          resize: vertical;
          padding: 0.5rem;
          border: 2px solid ${interactable.btn_main};
          border-radius: 0.25rem;
          transition: 250ms ease;
        }
        .noteEdit textarea:focus {
          border: 2px solid ${interactable.btn_hover};
        }

        .noteEditActions {
          margin-top: auto;
          display: flex;
          flex-direction: row;
          flex-wrap: nowrap;
          gap: 0.5rem;
        }

        /* tablet: 641px to 1007px */
        @media (min-width: 641px) and (max-width: 1007px) {
          .notesContainer {
            justify-content: center;
          }
          .noteCard {
            width: 35vw;
            min-width: 350px;
          }
        }
        /* Mobile: max-width 640px */
        @media (max-width: 640px) {
          .noteCard {
            width: 100%;
          }
        }
      `}</style>
    </>
  );
}
