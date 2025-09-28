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

function getRandomColor() {
  const r = Math.floor(Math.random() * 156 + 100); // pastel colors
  const g = Math.floor(Math.random() * 156 + 100);
  const b = Math.floor(Math.random() * 156 + 100);
  return `rgb(${r}, ${g}, ${b})`;
}

function Card({ id, text, color, answered, onToggle, important, onToggleImp, onDelete, isInstructor }) {
  const cardColor = color || getRandomColor();
  const textColor = getTextColor(cardColor);

  return (
    <div
      className="relative p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
      style={{ backgroundColor: cardColor, color: textColor }}
      id={id}
    >
      {/* Important badge */}
      {important && (
        <div className="absolute top-2 right-2 bg-yellow-400 text-black text-xs font-semibold px-2 py-1 rounded-full">
          Important
        </div>
      )}

      {/* Question text */}
      <p className="text-lg md:text-xl font-semibold mb-5">{text}</p>

      {/* Checkboxes */}
      <div className="flex flex-col gap-3">
        <label className="flex items-center space-x-3 cursor-pointer text-lg">
          <input
            type="checkbox"
            checked={answered}
            onChange={onToggle}
            className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
          />
          <span>{answered ? "Answered" : "Not Answered"}</span>
        </label>

        <label className="flex items-center space-x-3 cursor-pointer text-lg">
          <input
            type="checkbox"
            checked={important}
            onChange={onToggleImp}
            className="w-5 h-5 text-yellow-500 border-gray-300 rounded focus:ring-2 focus:ring-yellow-400"
          />
          <span>Mark Important</span>
        </label>
      </div>

      
      {isInstructor && <button
        onClick={onDelete}
        className="mt-4 px-3 py-1 bg-red-500 hover:bg-red-600 text-white font-semibold text-sm rounded-lg transition"
      >
        Delete
      </button>}
    </div>
  );
}

export default Card;
