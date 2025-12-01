import { useEffect, useState, useCallback } from "react";
import { Sidebar } from "../notebooksidebar/notebooksidebar";
import { useNavigate, useParams } from "react-router-dom";
import debounce from "lodash.debounce";
import { FileText, ExternalLink, NotebookPen, Menu } from "lucide-react";

const NoteBookMain = () => {
  const { id } = useParams();
  const [title, setTitle] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [savedText, setSavedText] = useState("");
  const [data, setData] = useState({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigate = useNavigate();

  // Fetch notebook details
  useEffect(() => {
    const fetchNotebook = async () => {
      const res = await fetch(`http://localhost:3000/api/notebook/${id}`, {
        credentials: "include",
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      setData(data.data);
      setTitle(data.data.title);
    };

    if (id) fetchNotebook();
  }, [id]);

  // Debounced save function
  const saveTitle = useCallback(
    debounce(async (newTitle) => {
      setIsSaving(true);
      try {
        await fetch(`http://localhost:3000/api/notebook/${id}/update-title`, {
          credentials: "include",
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ title: newTitle }),
        })
          .then((response) => response.json())
          .then((data) => {
            if (data.success) {
              setSavedText("Saved!");
              setTimeout(() => setSavedText(""), 2000);
            } else {
              setSavedText("Failed to save!");
            }
          });
      } catch (error) {
        console.error("Error saving title:", error);
      } finally {
        setIsSaving(false);
      }
    }, 500),
    [id]
  );

  // Handle title change
  const handleTitleChange = (e) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    saveTitle(newTitle);
  };

  return (
    <div className="flex w-full dark:bg-PrimaryBlack bg-PrimaryWhite min-h-screen">
      {/* Mobile Menu Button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-40 p-2.5 bg-PrimaryBlue text-white rounded-xl shadow-lg hover:bg-blue-600 transition-colors"
        onClick={() => setIsSidebarOpen(true)}
        aria-label="Open notebooks"
      >
        <Menu size={22} />
      </button>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:relative z-50 lg:z-auto transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <Sidebar />
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 sm:p-6 lg:p-10 max-h-screen overflow-y-auto">
        {/* Mobile header spacer */}
        <div className="h-12 lg:hidden" />

        <div className="max-w-4xl mx-auto">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-xl">
                <NotebookPen className="text-PrimaryBlue" size={28} />
              </div>
              <div className="flex-1">
                <input
                  type="text"
                  value={title}
                  onChange={handleTitleChange}
                  className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-transparent dark:text-white text-DarkBlue border-none outline-none w-full placeholder:text-gray-400"
                  placeholder="Notebook title..."
                />
              </div>
                <div className="h-5 mt-1">
                  {isSaving && (
                    <span className="text-xs text-PrimaryBlue flex items-center gap-1">
                      <span className="w-2 h-2 border-2 border-PrimaryBlue/30 border-t-PrimaryBlue rounded-full animate-spin" />
                      Saving...
                    </span>
                  )}
                  {savedText && !isSaving && (
                    <span className="text-xs text-green-500">{savedText}</span>
                  )}
                </div>
            </div>
          </div>

          {/* Notes Section */}
          {data?.segments && data?.segments?.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <FileText size={18} className="text-PrimaryBlue" />
                <h3 className="text-sm font-medium dark:text-gray-400 text-gray-600">
                  Notes ({data.segments.length})
                </h3>
              </div>

              {data.segments.map((segment, index) => (
                <div
                  key={segment.id || index}
                  className="dark:bg-PrimaryGrayDark bg-SecondaryWhite rounded-2xl p-4 sm:p-5 border dark:border-PrimaryGrayLight/30 border-TertiaryWhite hover:dark:border-PrimaryGrayLight/50 hover:border-SecondaryWhite transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    {/* Note Content */}
                    <div className="flex-1 min-w-0">
                      <pre className="text-sm dark:text-gray-200 text-gray-700 whitespace-pre-wrap break-words font-sans leading-relaxed">
                        {segment.notes}
                      </pre>
                    </div>

                    {/* Actions */}
                    {segment.link && (
                      <button
                        onClick={() => navigate(segment.link)}
                        className="flex-shrink-0 px-4 py-2.5 bg-PrimaryBlue text-white rounded-xl hover:bg-blue-600 transition-colors flex items-center gap-2 text-sm font-medium"
                      >
                        <ExternalLink size={16} />
                        View Analysis
                      </button>
                    )}
                  </div>

                  {/* Note Footer */}
                  <div className="flex items-center justify-between mt-4 pt-3 border-t dark:border-PrimaryGrayLight/30 border-TertiaryWhite">
                    <span className="text-xs dark:text-gray-500 text-gray-400">
                      Note #{index + 1}
                    </span>
                    {segment.link && (
                      <span className="text-xs dark:text-gray-500 text-gray-400 truncate max-w-[200px]">
                        Linked to: {segment.link}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center">
              <div className="p-6 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-full mb-6">
                <FileText className="text-PrimaryBlue" size={40} />
              </div>
              <h3 className="text-xl font-semibold dark:text-white text-DarkBlue mb-2">
                No notes yet
              </h3>
              <p className="dark:text-gray-400 text-gray-500 max-w-sm text-sm">
                Use the "Add Notes" button while browsing to save important information to this notebook.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NoteBookMain;