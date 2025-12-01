import { useEffect, useState } from "react";
import { Sidebar } from "../components/uploadDocSidebar/sidebar";
import Loader from "../components/uploadDocSidebar/loader";
import { v4 as uuidv4 } from "uuid";
import AuthAxios from "../utils/Authaxios";
import { useNavigate, useParams } from "react-router-dom";
import chatTriangler from "../assets/svgs/chat-triangle.svg";
import { Menu, X, FileText, Scale, ChevronDown, ChevronUp, Upload } from "lucide-react";

const UploadDocument = () => {
  const { id } = useParams();
  const [activeDocId, setActiveDocId] = useState(id);
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingStageTime, setLoadingStageTime] = useState(1000);
  const [summary, setSummary] = useState("");
  const [paths, setPaths] = useState([]);
  const [activeDoc, setActiveDoc] = useState(null);
  const [data, setData] = useState(null);
  const [lsi, setLsi] = useState(null);
  const [loadingLsi, setLoadingLsi] = useState(false);
  const [selectedKey, setSelectedKey] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigate = useNavigate();

  const toggleKey = (key) => {
    setSelectedKey(selectedKey === key ? null : key);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const newDoc = {
    id: uuidv4(),
    title: "Untitled Document",
  };

  const CallSummarizeApi = async (text) => {
    try {
      setLoading(true);
      setIsSidebarOpen(false); // Close sidebar on mobile when processing
      console.log("Summarizing text...");

      const startTime = Date.now();
      
      const response = await AuthAxios.post("/summarize", {
        input_text: text,
      });

      const data = response.data;
      const duration = Date.now() - startTime;

      setLoadingStageTime(duration + 1000);

      if (!data.success) {
        throw new Error(data.message || "Failed to summarize document");
      }

      const generatedSummary = data.data?.summary_text || "";
      setData(data.data);
      setSummary(generatedSummary);
      setPaths(data.data?.paths || []);
      setLsi(data.data?.legalStatutes || {});

      const titleSnippet =
        generatedSummary.split(" ").slice(0, 5).join(" ") + "...";

      const docToSave = {
        ...newDoc,
        title: titleSnippet || newDoc.title,
      };

      await AuthAxios.post("/doc", {
        documentId: docToSave.id,
        title: docToSave.title,
        summary: generatedSummary,
        statutes: data.data?.legalStatutes || {},
        paths: data.data?.paths || [],
      })
        .then((response) => {
          const backendResponse = response.data;
          if (backendResponse.success) {
            console.log("Document saved successfully");
            // Add the new doc with the correct structure matching what the API returns
            const newDocEntry = {
              documentId: docToSave.id,
              summary: generatedSummary,
              statutes: data.data?.legalStatutes || {},
              paths: data.data?.paths || [],
            };
            setDocs((prevDocs) => [newDocEntry, ...prevDocs]);
            setActiveDocId(docToSave.id);
          } else {
            console.error("Failed to save document:", backendResponse.error);
          }
        })
        .catch((error) => {
          console.error("Error while saving document to backend:", error.message);
        });

      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error("Error:", error);
    }
  };

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const res = await AuthAxios.get("/doc");
      const data = res.data;
      if (data.success) {
        setDocs(data.data);
        if (data.data.length > 0 && !id) {
          // Only auto-select first doc if no id in URL
          const firstDoc = data.data[0];
          setActiveDocId(firstDoc.documentId);
          setSummary(firstDoc.summary || "");
          setPaths(firstDoc.paths || []);
          setLsi(firstDoc.statutes || {});
        }
      } else {
        console.error("Failed to fetch documents");
      }
    } catch (err) {
      console.error("An error occurred while fetching documents:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  useEffect(() => {
    if (activeDocId) {
      const fetchActiveDoc = async () => {
        setLoading(true);
        try {
          const res = await AuthAxios.get(`/doc/${activeDocId}`);
          const data = res.data;
          if (data.success) {
            setSummary(data.data.summary || "");
            setPaths(data.data.paths || []);
            setLsi(data.data.statutes || {});
          } else {
            console.error("Failed to fetch the active document");
          }
        } catch (err) {
          console.error("Error while fetching the active document:", err);
        } finally {
          setLoading(false);
        }
      };

      fetchActiveDoc();
    }
  }, [activeDocId]);

  return (
    <div className="dark:bg-PrimaryBlack dark:text-gray-200 bg-PrimaryWhite text-black min-h-screen w-full flex relative">
      
      {/* Mobile Menu Button */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden fixed top-4 left-4 z-40 p-2.5 bg-PrimaryBlue text-white rounded-xl shadow-lg hover:bg-blue-600 transition-colors"
        aria-label="Toggle sidebar"
      >
        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:relative z-40 lg:z-auto transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <Sidebar
          activeDocId={activeDocId}
          docs={docs}
          onDocSelect={(docId) => {
            setActiveDocId(docId);
            setIsSidebarOpen(false); // Close sidebar on mobile after selection
          }}
          handlePdfText={(text) => {
            CallSummarizeApi(text);
          }}
        />
      </div>

      {loading && <Loader loadingStageTime={loadingStageTime} />}

      {/* Main Content */}
      <div className="flex-1 p-4 sm:p-6 lg:p-10 dark:bg-PrimaryBlack bg-PrimaryWhite max-h-screen overflow-y-auto">
        {/* Mobile header spacer */}
        <div className="h-12 lg:hidden" />
        
        {!loading && summary && (
          <div className="max-w-4xl mx-auto">
            {/* Summary Section */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-xl">
                  <FileText className="text-PrimaryBlue" size={28} />
                </div>
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold dark:text-white text-DarkBlue">
                  Document Summary
                </h3>
              </div>
              <div className="dark:bg-PrimaryGrayDark bg-SecondaryWhite rounded-2xl p-4 sm:p-6 border dark:border-PrimaryGrayLight/30 border-TertiaryWhite">
                <p className="dark:text-gray-300 text-gray-700 leading-relaxed text-sm sm:text-base">
                  {summary}
                </p>
              </div>
            </div>

            {/* Legal Statutes Section */}
            {lsi && Object.keys(lsi).length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-xl">
                    <Scale className="text-PrimaryBlue" size={28} />
                  </div>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold dark:text-white text-DarkBlue">
                    Applicable Laws & Statutes
                  </h3>
                </div>

                <div className="space-y-3">
                  {Object.keys(lsi).map((key) => (
                    <div
                      key={key}
                      className="dark:bg-PrimaryGrayDark bg-SecondaryWhite rounded-2xl overflow-hidden border dark:border-PrimaryGrayLight/30 border-TertiaryWhite transition-all duration-200"
                    >
                      {/* Accordion Header */}
                      <button
                        onClick={() => toggleKey(key)}
                        className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-3 hover:dark:bg-PrimaryGrayLight/30 hover:bg-TertiaryWhite transition-colors"
                      >
                        <span className="font-semibold dark:text-white text-DarkBlue text-sm sm:text-base">
                          {key}
                        </span>
                        <div className={`p-1.5 rounded-lg dark:bg-PrimaryGrayLight bg-TertiaryWhite transition-transform duration-200 ${selectedKey === key ? 'rotate-180' : ''}`}>
                          <ChevronDown size={18} className="dark:text-gray-400 text-gray-600" />
                        </div>
                      </button>

                      {/* Accordion Content */}
                      <div
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${
                          selectedKey === key ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
                        }`}
                      >
                        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0">
                          <div className="dark:bg-PrimaryGrayLight/50 bg-TertiaryWhite/50 rounded-xl p-4">
                            <p className="dark:text-gray-300 text-gray-700 text-sm sm:text-base leading-relaxed">
                              {lsi[key]}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Prior Case Retrieval Section */}
            {paths && paths.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-xl">
                    <FileText className="text-PrimaryBlue" size={28} />
                  </div>
                  <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold dark:text-white text-DarkBlue">
                    Similar Cases / Prior Case Retrieval
                  </h3>
                </div>
                
                <div className="grid gap-3 sm:gap-4">
                  {paths.map((pathItem, index) => {
                    const caseTitle = typeof pathItem === 'object' ? pathItem.case_title : pathItem;
                    const sourceUrl = typeof pathItem === 'object' ? pathItem.source_url : pathItem;
                    const displayName = caseTitle || sourceUrl || `Case ${index + 1}`;
                    
                    return (
                      <div
                        key={index}
                        className="dark:bg-PrimaryGrayDark bg-SecondaryWhite rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 border dark:border-PrimaryGrayLight/30 border-TertiaryWhite hover:dark:bg-PrimaryGrayLight/30 hover:bg-TertiaryWhite transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <h5 className="dark:text-white text-DarkBlue font-semibold truncate text-sm sm:text-base">
                            {displayName}
                          </h5>
                          {typeof pathItem === 'object' && pathItem.score && (
                            <div className="flex items-center gap-2 mt-2">
                              <div className="flex-1 max-w-[150px] h-2 bg-gray-200 dark:bg-PrimaryGrayLight rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-PrimaryBlue rounded-full transition-all duration-300"
                                  style={{ width: `${pathItem.score * 100}%` }}
                                />
                              </div>
                              <span className="text-xs dark:text-gray-400 text-gray-500">
                                {(pathItem.score * 100).toFixed(1)}% match
                              </span>
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => {
                            const pathname = typeof pathItem === 'object' 
                              ? (pathItem.source_url || pathItem.case_title || '').split(".")[0]
                              : pathItem.split(".")[0];
                            if (pathname) {
                              navigate(`/files/source/${pathname}`);
                            }
                          }}
                          className="px-4 py-2.5 text-sm bg-PrimaryBlue text-white rounded-xl hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                        >
                          <img
                            src={chatTriangler}
                            alt="chat"
                            width={14}
                            height={10}
                            className="brightness-0 invert"
                          />
                          View Document
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty state when no data */}
        {!loading && !summary && (
          <div className="flex flex-col items-center justify-center h-[70vh] text-center px-4">
            <div className="p-6 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-full mb-6">
              <Upload className="text-PrimaryBlue" size={48} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold dark:text-white text-DarkBlue mb-3">
              Upload a Document
            </h2>
            <p className="dark:text-gray-400 text-gray-500 max-w-md text-sm sm:text-base">
              Upload a legal document to get a summary, applicable laws, and similar cases.
            </p>
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden mt-6 px-6 py-3 bg-PrimaryBlue text-white rounded-xl hover:bg-blue-600 transition-colors flex items-center gap-2"
            >
              <Upload size={20} />
              Open Upload Panel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadDocument;
