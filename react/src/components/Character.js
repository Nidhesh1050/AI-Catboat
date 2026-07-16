import React, { useEffect, useState } from "react";
import { getCharacters, selectCharacter } from "../services/api";

const Character = ({ onNext }) => {
  const [characters, setCharacters] = useState([]);

  const userId = localStorage.getItem("userId"); // 🔥 FIX

  useEffect(() => {
    loadCharacters();
  }, []);

  const loadCharacters = async () => {
    const res = await getCharacters();
    setCharacters(res.data);
  };

  const handleSelect = async (id) => {
    if (!userId) {
      alert("User not logged in");
      return;
    }

    await selectCharacter({
      userId,
      characterId: id,
    });

    alert("Character Selected ❤️");

    onNext(); // 🔥 go to chat
  };

  return (
    <div>
      <h2>Select Character</h2>

      {characters.map((char) => (
        <div key={char._id}>
          <h3>{char.name}</h3>
          <button onClick={() => handleSelect(char._id)}>
            Select
          </button>
        </div>
      ))}
    </div>
  );
};

export default Character;