import "./Card.css";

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

function Card({ text, color, answered, onToggle }) {
  const textColor = getTextColor(color);

  return (
    <div
      className="board-card"
      style={{ backgroundColor: color, color: textColor }}
    >
      <p>{text}</p>

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={answered}
          onChange={onToggle}
        />
        <span>{answered ? "Answered ✅" : "Not Answered ❓"}</span>
      </label>
    </div>
  );
}

export default Card;
