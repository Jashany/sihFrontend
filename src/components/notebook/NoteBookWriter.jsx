import { useState, useRef, useEffect } from "react";
import { Pencil, X, Plus, BookOpen, ChevronDown, Save, FileText } from "lucide-react";
import { useLocation } from "react-router-dom";

const NotebookWriter = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [notebooks, setNotebooks] = useState([]);
  const [selectedNotebook, setSelectedNotebook] = useState(null);
  const [selectedNotebookTitle, setSelectedNotebookTitle] = useState("");
  const [segments, setSegments] = useState([]);
  const [editingSegment, setEditingSegment] = useState(null);
  const [newSegmentContent, setNewSegmentContent] = useState("");
  const [isAddingSegment, setIsAddingSegment] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const writerRef = useRef(null);

  const toggleDrawer = () => {
    setIsOpen(!isOpen);
  };

  const handleClickOutside = (event) => {
    if (writerRef.current && !writerRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    fetch("http://localhost:3000/api/notebook/get-chats", {
      credentials: "include",
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
      .then((response) => response.json())
      .then((data) => setNotebooks(data.data))
      .catch((error) => console.error("Error:", error));
  }, []);

  const handleNotebookSelect = (notebookId, title) => {
    setSelectedNotebook(notebookId);
    setSelectedNotebookTitle(title);
    setIsDropdownOpen(false);
    fetch(`http://localhost:3000/api/notebook/${notebookId}`, {
      credentials: "include",
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
      .then((response) => response.json())
      .then((data) => setSegments(data.data.segments))
      .catch((error) => console.error("Error:", error));
  };

  const handleAddProject = () => {
    const newNotebookTitle = prompt("Enter a title for the new notebook:");
    if (newNotebookTitle) {
      fetch("http://localhost:3000/api/notebook/create-notebook", {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newNotebookTitle }),
      })
        .then((response) => response.json())
        .then((data) => {
          setNotebooks([...notebooks, data.data]);
          handleNotebookSelect(data.data.notebookId, data.data.title);
        })
        .catch((error) => console.error("Error:", error));
    }
  };

  const handleEditSegment = (segmentId) => {
    const segment = segments.find((seg) => seg.segmentId === segmentId);
    setEditingSegment(segmentId);
    setNewSegmentContent(segment?.notes || "");
  };

  const saveEditedSegment = () => {
    fetch(
      `http://localhost:3000/api/notebook/${selectedNotebook}/update-segment/${editingSegment}`,
      {
        credentials: "include",
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: newSegmentContent }),
      }
    )
      .then(() => {
        setSegments(
          segments.map((segment) =>
            segment.segmentId === editingSegment
              ? { ...segment, notes: newSegmentContent }
              : segment
          )
        );
        setEditingSegment(null);
        setNewSegmentContent("");
      })
      .catch((error) => console.error("Error:", error));
  };

  const handleAddSegment = () => {
    setIsAddingSegment(true);
    setNewSegmentContent("");
  };

  // Check if we're on a linkable page (chat with ID or upload document with ID)
  const isChatPath = /^\/chat\/[a-f0-9-]+$/i.test(location.pathname);
  const isUploadPath = /^\/chat\/upload\/[a-f0-9-]+$/i.test(location.pathname);
  const isLinkablePage = isChatPath || isUploadPath;
  const matchedPathname = isLinkablePage ? location.pathname : null;

  const saveNewSegment = () => {
    fetch(
      `http://localhost:3000/api/notebook/${selectedNotebook}/add-segment`,
      {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: newSegmentContent,
          link: matchedPathname,
        }),
      }
    )
      .then((response) => response.json())
      .then((data) => {
        setSegments(data.data.segments);
        setIsAddingSegment(false);
        setNewSegmentContent("");
      })
      .catch((error) => console.error("Error:", error));
  };

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={toggleDrawer}
        className="fixed bottom-6 right-6 z-30 p-4 rounded-full bg-PrimaryBlue text-white shadow-lg shadow-PrimaryBlue/30 hover:bg-blue-600 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2 group"
        aria-label="Add notes"
      >
        <Pencil size={22} className="group-hover:rotate-12 transition-transform" />
        <span className="hidden sm:inline font-medium">Add Notes</span>
      </button>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          onClick={toggleDrawer}
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <div
        ref={writerRef}
        className={`
          fixed top-0 right-0 h-screen overflow-hidden flex flex-col
          dark:bg-PrimaryGrayDark bg-TertiaryWhite shadow-2xl z-50
          transform transition-transform duration-300 ease-in-out
          w-full sm:w-[420px]
          ${isOpen ? "translate-x-0" : "translate-x-full"}
        `}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b dark:border-PrimaryGrayLight/30 border-SecondaryWhite flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-xl">
                <Pencil className="text-PrimaryBlue" size={20} />
              </div>
              <h2 className="dark:text-white text-DarkBlue font-bold text-lg">
                Quick Notes
              </h2>
            </div>
            <button
              onClick={toggleDrawer}
              className="p-2 rounded-xl dark:bg-PrimaryGrayLight bg-SecondaryWhite dark:text-white text-DarkBlue hover:bg-opacity-80 transition-colors"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* New Notebook Button */}
          <button
            onClick={handleAddProject}
            className="w-full bg-PrimaryBlue text-white px-4 py-3 rounded-xl flex justify-center items-center gap-2 hover:bg-blue-600 active:scale-[0.98] transition-all duration-200 font-medium"
          >
            <Plus size={18} />
            New Notebook
          </button>

          {/* Notebook Selector */}
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full p-3 dark:bg-PrimaryGrayLight bg-SecondaryWhite dark:text-white text-DarkBlue rounded-xl flex items-center justify-between transition-colors border-2 dark:border-PrimaryGrayLight/50 border-SecondaryWhite focus:border-PrimaryBlue"
            >
              <div className="flex items-center gap-2">
                <BookOpen size={18} className="text-PrimaryBlue" />
                <span className="truncate">
                  {selectedNotebookTitle || "Select a notebook"}
                </span>
              </div>
              <ChevronDown
                size={18}
                className={`transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
              />
            </button>

            {/* Dropdown */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 dark:bg-PrimaryGrayLight bg-white rounded-xl shadow-lg border dark:border-PrimaryGrayLight/50 border-SecondaryWhite overflow-hidden z-10 max-h-48 overflow-y-auto">
                {notebooks && notebooks.length > 0 ? (
                  notebooks.map((notebook) => (
                    <button
                      key={notebook?.notebookId}
                      onClick={() => handleNotebookSelect(notebook?.notebookId, notebook?.title)}
                      className={`w-full p-3 text-left dark:text-white text-DarkBlue hover:dark:bg-PrimaryGrayDark hover:bg-SecondaryWhite transition-colors flex items-center gap-2 ${
                        selectedNotebook === notebook?.notebookId ? "dark:bg-PrimaryBlue/20 bg-PrimaryBlue/10" : ""
                      }`}
                    >
                      <BookOpen size={16} className="text-gray-400 flex-shrink-0" />
                      <span className="truncate">{notebook?.title}</span>
                    </button>
                  ))
                ) : (
                  <div className="p-3 text-center dark:text-gray-400 text-gray-500 text-sm">
                    No notebooks yet
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Current Page Link Indicator */}
          

          {/* Segments List */}
          {selectedNotebook && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs dark:text-gray-500 text-gray-400 uppercase tracking-wider font-medium">
                  Notes ({segments.length})
                </span>
              </div>

              {segments.map((segment) => (
                <div
                  key={segment.segmentId}
                  className="dark:bg-PrimaryGrayLight/50 bg-white p-4 rounded-xl border dark:border-PrimaryGrayLight/30 border-SecondaryWhite"
                >
                  {editingSegment === segment.segmentId ? (
                    <div className="space-y-3">
                      <textarea
                        value={newSegmentContent}
                        onChange={(e) => setNewSegmentContent(e.target.value)}
                        className="w-full p-3 text-sm dark:text-white text-DarkBlue dark:bg-PrimaryGrayDark bg-SecondaryWhite rounded-xl border-2 dark:border-PrimaryGrayLight/30 border-SecondaryWhite focus:border-PrimaryBlue outline-none transition-colors resize-none"
                        rows={4}
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setEditingSegment(null)}
                          className="px-4 py-2 text-sm font-medium dark:text-gray-300 text-gray-600 dark:bg-PrimaryGrayDark bg-SecondaryWhite rounded-lg hover:opacity-80 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={saveEditedSegment}
                          className="px-4 py-2 text-sm font-medium text-white bg-PrimaryBlue rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-1"
                        >
                          <Save size={14} />
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm dark:text-gray-200 text-gray-700 whitespace-pre-line leading-relaxed">
                        {segment?.notes}
                      </p>
                      <button
                        className="mt-3 text-xs font-medium text-PrimaryBlue hover:underline"
                        onClick={() => handleEditSegment(segment?.segmentId)}
                      >
                        Edit
                      </button>
                    </>
                  )}
                </div>
              ))}

              {/* Add Segment Button */}
              {!isAddingSegment && (
                <button
                  onClick={handleAddSegment}
                  className="w-full p-3 text-sm font-medium text-PrimaryBlue border-2 border-dashed dark:border-PrimaryGrayLight/50 border-SecondaryWhite rounded-xl hover:dark:bg-PrimaryGrayLight/30 hover:bg-SecondaryWhite transition-colors flex items-center justify-center gap-2"
                >
                  <Plus size={16} />
                  Add Note
                </button>
              )}

              {/* New Segment Form */}
              {isAddingSegment && (
                <div className="dark:bg-PrimaryGrayLight/50 bg-white p-4 rounded-xl border-2 border-PrimaryBlue/50 space-y-3">
                  <textarea
                    value={newSegmentContent}
                    onChange={(e) => setNewSegmentContent(e.target.value)}
                    className="w-full p-3 text-sm dark:text-white text-DarkBlue dark:bg-PrimaryGrayDark bg-SecondaryWhite rounded-xl border-2 dark:border-PrimaryGrayLight/30 border-SecondaryWhite focus:border-PrimaryBlue outline-none transition-colors resize-none"
                    rows={4}
                    placeholder="Write your note here..."
                    autoFocus
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setIsAddingSegment(false)}
                      className="px-4 py-2 text-sm font-medium dark:text-gray-300 text-gray-600 dark:bg-PrimaryGrayDark bg-SecondaryWhite rounded-lg hover:opacity-80 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={saveNewSegment}
                      disabled={!newSegmentContent.trim()}
                      className="px-4 py-2 text-sm font-medium text-white bg-PrimaryBlue rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
                    >
                      <Save size={14} />
                      Save Note
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Empty State */}
          {!selectedNotebook && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="p-4 bg-gray-100 dark:bg-PrimaryGrayLight/30 rounded-full mb-3">
                <FileText className="text-gray-400 dark:text-gray-500" size={28} />
              </div>
              <p className="dark:text-gray-400 text-gray-500 text-sm">
                Select a notebook to start adding notes
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default NotebookWriter;