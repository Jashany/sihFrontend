import { useEffect, useState } from "react";
import { NotebookPen, Menu, X, Plus, BookOpen } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

export function Sidebar({ activeNotebookId, notebooks, onNotebookSelect, onSearch }) {
  const [notebookList, setNotebookList] = useState([]);
  const [activeIdMain, setActiveIdMain] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    setActiveIdMain(id);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, [id]);

  const notebookSelect = (id) => {
    navigate(`/chat/notebook/${id}`);
    setIsSidebarOpen(false);
  };

  useEffect(() => {
    fetch("http://localhost:3000/api/notebook/get-chats", {
      credentials: "include",
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((response) => response.json())
      .then((data) => {
        setNotebookList(data.data);
        if (data.data.length > 0 && !id) navigate(`/chat/notebook/${data.data[0].notebookId}`);
      })
      .catch((error) => {
        console.error("Error:", error);
      });
  }, []);

  const createNotebook = () => {
    fetch("http://localhost:3000/api/notebook/create-notebook", {
      credentials: "include",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((response) => response.json())
      .then((data) => {
        setNotebookList((prevList) => [...prevList, data.data]);
        navigate(`/chat/notebook/${data.data.notebookId}`);
        setIsSidebarOpen(false);
      })
      .catch((error) => console.error("Error:", error));
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-40 p-2.5 bg-PrimaryBlue text-white rounded-xl shadow-lg hover:bg-blue-600 transition-colors"
        onClick={() => setIsSidebarOpen(true)}
        aria-label="Open notebooks"
      >
        <NotebookPen size={22} />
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
        className={`
          fixed lg:relative z-50 lg:z-auto
          w-[320px] sm:w-[350px] lg:w-[380px] h-screen
          dark:bg-PrimaryGrayDark bg-TertiaryWhite
          flex flex-col border-r dark:border-PrimaryGrayLight/30 border-SecondaryWhite
          transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b dark:border-PrimaryGrayLight/30 border-SecondaryWhite">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-xl">
                <BookOpen className="text-PrimaryBlue" size={22} />
              </div>
              <h1 className="dark:text-white text-DarkBlue font-bold text-lg">
                Notebooks
              </h1>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-2 rounded-xl dark:bg-PrimaryGrayLight bg-SecondaryWhite dark:text-white text-DarkBlue"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Create Button */}
        <div className="p-4 sm:p-5">
          <button
            onClick={createNotebook}
            className="w-full bg-PrimaryBlue text-white px-5 py-3 rounded-xl flex justify-center items-center gap-3 hover:bg-blue-600 active:scale-[0.98] transition-all duration-200 font-medium shadow-lg shadow-PrimaryBlue/20"
          >
            <Plus size={20} />
            Create Notebook
          </button>
        </div>

        {/* Notebook Count */}
        <div className="px-4 sm:px-5 pb-2">
          <span className="text-xs dark:text-gray-500 text-gray-400 uppercase tracking-wider font-medium">
            {notebookList?.length || 0} Notebook{notebookList?.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Notebook List */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-4 pb-4">
          {notebookList && notebookList.length > 0 ? (
            <div className="space-y-2">
              {notebookList.map((doc) => (
                <button
                  key={doc?.notebookId}
                  onClick={() => notebookSelect(doc?.notebookId)}
                  className={`group w-full text-left p-3 sm:p-4 transition-all duration-200 rounded-xl flex items-center gap-3 ${
                    activeIdMain === doc?.notebookId
                      ? "dark:bg-PrimaryBlue/20 bg-PrimaryBlue/10 border-2 border-PrimaryBlue/50"
                      : "dark:bg-PrimaryGrayLight/30 bg-PrimaryWhite border-2 border-transparent hover:dark:bg-PrimaryGrayLight/50 hover:bg-SecondaryWhite"
                  }`}
                >
                  <div className={`p-2 rounded-lg flex-shrink-0 ${
                    activeIdMain === doc?.notebookId
                      ? "bg-PrimaryBlue/20 dark:bg-PrimaryBlue/30"
                      : "bg-gray-100 dark:bg-PrimaryGrayLight/50 group-hover:bg-PrimaryBlue/10 dark:group-hover:bg-PrimaryBlue/20"
                  }`}>
                    <NotebookPen
                      size={16}
                      className={activeIdMain === doc?.notebookId ? "text-PrimaryBlue" : "text-gray-500 dark:text-gray-400 group-hover:text-PrimaryBlue"}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-medium text-sm leading-tight truncate ${
                      activeIdMain === doc?.notebookId
                        ? "dark:text-PrimaryBlue text-PrimaryBlue"
                        : "dark:text-white text-DarkBlue"
                    }`}>
                      {doc?.title || "Untitled Notebook"}
                    </h3>
                    <p className="text-xs dark:text-gray-500 text-gray-400 mt-1">
                      {doc?.segments?.length || 0} notes
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <div className="p-4 bg-gray-100 dark:bg-PrimaryGrayLight/30 rounded-full mb-3">
                <BookOpen className="text-gray-400 dark:text-gray-500" size={32} />
              </div>
              <p className="dark:text-gray-500 text-gray-400 text-sm">
                No notebooks yet
              </p>
              <p className="dark:text-gray-600 text-gray-300 text-xs mt-1">
                Create one to get started
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}