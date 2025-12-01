import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import upload from "../../assets/svgs/upload.svg";
import UploadButton from "./blueButton";
import DocumentListItem from "./upload-doc-list-item";
import { SearchBar } from "../sidebar/search-bar";
import { FileText, FolderOpen } from "lucide-react";

export function Sidebar({ activeDocId, docs, onDocSelect, handlePdfText }) {
  const navigate = useNavigate();
  const [filteredDocs, setFilteredDocs] = useState(docs);

  useEffect(() => {
    setFilteredDocs(docs);
  }, [docs]);

  // Handle search input
  const handleSearch = (searchTerm) => {
    if (!searchTerm) {
      setFilteredDocs(docs);
      return;
    }
    const lowercasedTerm = searchTerm.toLowerCase();
    const filtered = docs.filter((doc) =>
      doc.summary?.toLowerCase().includes(lowercasedTerm) ||
      doc.title?.toLowerCase().includes(lowercasedTerm)
    );
    setFilteredDocs(filtered);
  };

  return (
    <div className="w-[320px] sm:w-[350px] lg:w-[380px] h-screen dark:bg-PrimaryGrayDark bg-TertiaryWhite flex flex-col">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b dark:border-PrimaryGrayLight/30 border-SecondaryWhite">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-xl">
            <FolderOpen className="text-PrimaryBlue" size={22} />
          </div>
          <h1 className="dark:text-white text-DarkBlue font-bold text-lg">
            Your Documents
          </h1>
        </div>
      </div>

      {/* Upload & Search */}
      <div className="p-4 sm:p-5 space-y-3">
        <UploadButton
          name="Upload Document"
          svg={upload}
          handleText={handlePdfText}
        />
        <SearchBar onSearch={handleSearch} />
      </div>

      {/* Document Count */}
      <div className="px-4 sm:px-5 pb-2">
        <span className="text-xs dark:text-gray-500 text-gray-400 uppercase tracking-wider font-medium">
          {filteredDocs?.length || 0} Document{filteredDocs?.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Document List */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-4 pb-4 scrollbar-thin dark:scrollbar-thumb-PrimaryGrayLight scrollbar-thumb-SecondaryWhite">
        {filteredDocs && filteredDocs.length > 0 ? (
          <div className="space-y-2">
            {filteredDocs.map((doc) => (
              <DocumentListItem
                key={doc.documentId || doc.id}
                title={doc.summary || doc.title || "Untitled Document"}
                isActive={doc.documentId === activeDocId || doc.id === activeDocId}
                onClick={() => {
                  const docId = doc.documentId || doc.id;
                  navigate(`/chat/upload/${docId}`);
                  onDocSelect(docId);
                }}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <div className="p-4 bg-gray-100 dark:bg-PrimaryGrayLight/30 rounded-full mb-3">
              <FileText className="text-gray-400 dark:text-gray-500" size={32} />
            </div>
            <p className="dark:text-gray-500 text-gray-400 text-sm">
              No documents yet
            </p>
            <p className="dark:text-gray-600 text-gray-300 text-xs mt-1">
              Upload a PDF to get started
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
