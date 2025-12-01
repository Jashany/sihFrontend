import { useState } from "react";
import { Sidebar } from "../components/notebooksidebar/notebooksidebar";
import { useNavigate } from "react-router-dom";
import { BookOpen, Plus } from "lucide-react";

const NotebookPage = () => {
  const [activeNotebook, setActiveNotebookId] = useState("1");
  const [notebooks, setNotebooks] = useState("");
  const navigate = useNavigate();

  const onNotebookSelect = (id) => {
    setActiveNotebookId(id);
    navigate(`/chat/notebook/${id}`);
  };

  const SetActiveNotebooks = (notebook) => {
    setNotebooks(notebook);
  };

  return (
    <div className="flex dark:bg-PrimaryBlack bg-PrimaryWhite dark:text-gray-200 text-black min-h-screen w-full">
      <Sidebar
        activeNotebookId={setActiveNotebookId}
        onNotebookSelect={onNotebookSelect}
        notebooks={notebooks}
      />

      {/* Main Content - Empty State */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 lg:p-10">
        <div className="p-6 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-full mb-6">
          <BookOpen className="text-PrimaryBlue" size={48} />
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold dark:text-white text-DarkBlue mb-3 text-center">
          Select a Notebook
        </h2>
        <p className="dark:text-gray-400 text-gray-500 max-w-md text-sm sm:text-base text-center">
          Choose a notebook from the sidebar to view your notes, or create a new one to get started.
        </p>
      </div>
    </div>
  );
};

export default NotebookPage;