import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Loader from "../components/common/Loader";
import { characterApi } from "../services/api";
import { useAuth } from "../context/AuthContext";

const fallbackCharacter = {
  _id: "alina-static",
  name: "Alina",
  description: "Friendly, caring AI companion who listens and supports your day.",
  image: "/ai_images/alina.jpg"
};

const CharacterSelectionPage = () => {
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectingId, setSelectingId] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadCharacters = async () => {
      try {
        const response = await characterApi.getCharacters();
        const list = response?.data?.length ? response.data : [fallbackCharacter];
        setCharacters(list);
      } catch (error) {
        setCharacters([fallbackCharacter]);
      } finally {
        setLoading(false);
      }
    };
    loadCharacters();
  }, []);

  const onSelect = async (character) => {
    if (!user?._id) return toast.error("Please login first.");
    setSelectingId(character._id);
    try {
      if (character._id !== "alina-static") {
        await characterApi.selectCharacter({
          userId: user._id,
          characterId: character._id
        });
      }
      localStorage.setItem("selectedCharacter", JSON.stringify(character));
      toast.success(`${character.name} selected`);
      navigate("/chat");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Character selection failed");
    } finally {
      setSelectingId("");
    }
  };

  if (loading) return <Loader label="Preparing characters..." />;

  return (
    <section className="page-section">
      <div className="page-header">
        <h1>Choose your AI Girlfriend</h1>
        <p className="muted-text">Select your premium companion and start chatting.</p>
      </div>
      <div className="grid-cards">
        {characters.map((character) => (
          <article key={character._id} className="card character-card hover-lift">
            <img
              src={character.image || "/ai_images/alina.jpg"}
              alt={character.name}
              className="character-image"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src =
                  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Crect width='100%25' height='100%25' fill='%23272645'/%3E%3Ctext x='50%25' y='50%25' font-size='38' text-anchor='middle' fill='%23ffffff' dy='.3em'%3EAlina%3C/text%3E%3C/svg%3E";
              }}
            />
            <div className="card-content">
              <h3>{character.name || "Alina"}</h3>
              <p>{character.description || fallbackCharacter.description}</p>
              <button className="btn btn-primary" onClick={() => onSelect(character)} disabled={selectingId === character._id}>
                {selectingId === character._id ? "Selecting..." : "Select"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default CharacterSelectionPage;
