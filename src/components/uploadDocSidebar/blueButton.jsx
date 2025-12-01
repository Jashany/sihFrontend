import { useRef, useState } from "react";
import pdfToText from "react-pdftotext";
import { Upload, Loader2 } from "lucide-react";

const UploadButton = ({ name, svg, handleText }) => {
  const fileInput = useRef();
  const [isUploading, setIsUploading] = useState(false);

  const handleClick = () => {
    if (fileInput.current) {
      fileInput.current.click();
    }
  };

  function extractText(event) {
    const file = event.target.files[0];
    if (!file) return;

    setIsUploading(true);
    pdfToText(file)
      .then((text) => {
        handleText(text);
        setIsUploading(false);
      })
      .catch((error) => {
        console.error(error, "Failed to extract text from pdf");
        setIsUploading(false);
      });

    // Reset file input so the same file can be uploaded again
    event.target.value = "";
  }

  return (
    <button
      className="bg-PrimaryBlue text-white px-5 py-3 rounded-xl flex w-full justify-center items-center gap-3 hover:bg-blue-600 active:scale-[0.98] transition-all duration-200 font-medium shadow-lg shadow-PrimaryBlue/20 disabled:opacity-70 disabled:cursor-not-allowed"
      onClick={handleClick}
      disabled={isUploading}
    >
      {isUploading ? (
        <>
          <Loader2 size={20} className="animate-spin" />
          Processing...
        </>
      ) : (
        <>
          <Upload size={20} />
          {name}
        </>
      )}
      <input
        type="file"
        className="hidden"
        ref={fileInput}
        accept=".pdf, .doc, .docx"
        onChange={extractText}
      />
    </button>
  );
};

export default UploadButton;
