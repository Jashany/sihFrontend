import { useState } from "react";
import { Search } from "lucide-react";

export function SearchBar({ onSearch }) {
  const [isFocused, setIsFocused] = useState(false);
  const [value, setValue] = useState("");

  const handleChange = (e) => {
    setValue(e.target.value);
    onSearch?.(e.target.value);
  };

  return (
    <div className="w-full">
      <div
        className={`relative flex items-center dark:bg-PrimaryGrayLight/50 bg-PrimaryWhite rounded-xl border-2 transition-colors duration-200 ${
          isFocused
            ? "border-PrimaryBlue dark:border-PrimaryBlue"
            : "border-SecondaryWhite dark:border-PrimaryGrayLight/30"
        }`}
      >
        <Search
          size={18}
          className={`absolute left-3 transition-colors ${
            isFocused ? "text-PrimaryBlue" : "text-gray-400 dark:text-gray-500"
          }`}
        />
        <input
          type="text"
          value={value}
          placeholder="Search documents..."
          className="w-full dark:bg-transparent bg-transparent dark:text-white text-DarkBlue placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none"
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
        {value && (
          <button
            onClick={() => {
              setValue("");
              onSearch?.("");
            }}
            className="absolute right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}
