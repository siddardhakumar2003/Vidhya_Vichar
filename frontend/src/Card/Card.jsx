import "./Card.css";

// Helper function to calculate readable text color based on background
function getTextColor(bgColor) {
  let color = bgColor.replace("#", "");
  if (color.length === 3) {
    color = color.split("").map((c) => c + c).join("");
  }

  const r = parseInt(color.substr(0, 2), 16);
  const g = parseInt(color.substr(2, 2), 16);
  const b = parseInt(color.substr(4, 2), 16);

  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? "black" : "white";
}

function Card({ id, text, color, answered, onToggle, important, onToggleImp, onDelete }) {
  const textColor = getTextColor(color);

  return (
    <div
      className={`board-card ${important ? "important" : ""}`}
      style={{ backgroundColor: color, color: textColor }}
      id={id}
    >
      {/* Important badge */}
      {important && <div className="important-badge">⭐ Important</div>}

      {/* Question text */}
      <p>{text}</p>

      {/* Checkboxes */}
      <label className="checkbox-label">
        <input type="checkbox" checked={answered} onChange={onToggle} />
        <span>{answered ? "Answered ✅" : "Not Answered ❓"}</span>

        <input type="checkbox" checked={important} onChange={onToggleImp} />
        <span>Mark Important</span>
      </label>

      {/* Delete button */}
      <button className="delete-btn" onClick={onDelete}>
        🗑️ Delete
      </button>
    </div>
  );
}

export default Card;
