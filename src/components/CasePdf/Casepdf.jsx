import axios from "axios";
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { translateToLanguage } from "../../services/LanguageEnglish";
import AuthAxios from "../../utils/Authaxios";
import { FileText, Scale, ChevronDown, Loader2, BookOpen, ExternalLink } from "lucide-react";
import chatTriangler from "../../assets/svgs/chat-triangle.svg";

const Casepdf = () => {
  const [caseData, setCaseData] = useState(null);
  const [pdfUrl, setPdfUrl] = useState("");
  const [selectedSections, setSelectedSections] = useState([]);
  const [translatedContent, setTranslatedContent] = useState({});
  const [text, setText] = useState("");
  const { source } = useParams();
  const navigate = useNavigate();
  
  // Summary states
  const [showSummary, setShowSummary] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summary, setSummary] = useState("");
  const [lsi, setLsi] = useState(null);
  const [paths, setPaths] = useState([]);
  const [selectedKey, setSelectedKey] = useState(null);

  const realSource = source.split("_")[1];

  const toggleKey = (key) => {
    setSelectedKey(selectedKey === key ? null : key);
  };

  // Fetch text content
  useEffect(() => {
    const fetchText = async () => {
      try {
        const response = await axios.get(
          `https://pub-d58fae2843f34cfcbf2cfb0606b5efaf.r2.dev/judgmenttxts/${realSource}.txt`
        );
        setText(response.data);
      } catch (error) {
        console.error("Failed to fetch text content:", error);
      }
    };
    if (source) fetchText();
  }, [source, realSource]);

  // Fetch case data
  useEffect(() => {
    const fetchCaseData = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/cases/${realSource}`);
        const data = await response.json();
        setCaseData(data);
      } catch (error) {
        console.error("Failed to fetch case data:", error);
      }
    };
    if (source) fetchCaseData();
  }, [source, realSource]);

  // Set PDF URL
  useEffect(() => {
    if (caseData?.data?.PDF_Path) {
      const pdfPath = caseData.data.PDF_Path;
      const url = `https://pub-d58fae2843f34cfcbf2cfb0606b5efaf.r2.dev/${pdfPath}`;
      setPdfUrl(url);
    }
  }, [caseData]);

  // Handle translation
  const handleTranslation = async (textToTranslate, lang) => {
    if (!textToTranslate) return "";
    try {
      const translatedText = await translateToLanguage(textToTranslate, lang);
      return translatedText;
    } catch (error) {
      console.error("Error translating content:", error);
      return textToTranslate;
    }
  };

  // Translate case data
  useEffect(() => {
    const translateCaseData = async () => {
      const targetLang = localStorage.getItem("targetLanguage") || "hi";
      if (!caseData?.data) return;

      const translatedData = {
        CourtName: await handleTranslation(caseData.data.Court_Name, targetLang),
        CaseTitle: await handleTranslation(caseData.data.Case_Title, targetLang),
        Author: await handleTranslation(caseData.data.Judgment_Author, targetLang),
        Bench: await handleTranslation(caseData.data.Bench, targetLang),
        Citations: await handleTranslation(caseData.data.Citations, targetLang),
      };
      setTranslatedContent(translatedData);
    };

    translateCaseData();
  }, [caseData]);

  // Generate Summary
  const handleGenerateSummary = async () => {
    if (!text) return;
    
    setSummaryLoading(true);
    setShowSummary(true);
    
    try {
      const response = await AuthAxios.post("/summarize", {
        input_text: text,
      });

      const data = response.data;

      if (data.success) {
        setSummary(data.data?.summary_text || "");
        setPaths(data.data?.paths || []);
        setLsi(data.data?.legalStatutes || {});
      } else {
        console.error("Failed to generate summary:", data.message);
      }
    } catch (error) {
      console.error("Error generating summary:", error);
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleCheckboxChange = (section) => {
    setSelectedSections((prev) =>
      prev.includes(section)
        ? prev.filter((item) => item !== section)
        : [...prev, section]
    );
  };

  const renderSelectedContent = () => {
    if (selectedSections.length === 0) return null;

    const sections = {
      Issues: caseData?.data?.Issues,
      Facts: caseData?.data?.Facts,
      Conclusions: caseData?.data?.Conclusions,
    };

    const contentSections = selectedSections
      .map((section) => {
        const content = sections[section];
        if (!content || content.length === 0) return null;

        return (
          <div
            className="dark:bg-PrimaryGrayDark bg-SecondaryWhite rounded-2xl p-4 sm:p-5 border dark:border-PrimaryGrayLight/30 border-TertiaryWhite mb-4"
            key={section}
          >
            <h3 className="dark:text-white text-DarkBlue font-bold text-lg mb-3">
              {section}
            </h3>
            {content.map((item, index) => (
              <p key={index} className="dark:text-gray-300 text-gray-700 mb-2 text-sm leading-relaxed">
                {item || `No ${section.slice(0, -1)} provided`}
              </p>
            ))}
          </div>
        );
      })
      .filter(Boolean);

    if (contentSections.length === 0) {
      return (
        <p className="dark:text-gray-400 text-gray-500 mt-5">
          No content available for the selected sections.
        </p>
      );
    }

    return contentSections;
  };

  const isCitations = caseData?.data?.Citations && caseData.data.Citations !== "Not Found";
  const isBenchFound = caseData?.data?.Bench && caseData.data.Bench !== "Not Found";
  const isAuthorFound = caseData?.data?.Judgment_Author && caseData.data.Judgment_Author !== "Not Found";

  return (
    <div
      className="flex-1 flex flex-col max-h-screen overflow-y-auto dark:bg-PrimaryBlack bg-PrimaryWhite"
      style={{ scrollbarWidth: "thin" }}
    >
      <div className="max-w-5xl mx-auto w-full p-4 sm:p-6 lg:p-8">
        {/* Mobile header spacer */}
        <div className="h-14 lg:hidden" />

        {/* Case Header */}
        <div className="text-center mb-8">
          <p className="dark:text-gray-400 text-gray-500 text-sm mb-2">
            {translatedContent?.CourtName || "Loading..."}
          </p>
          <h1 className="dark:text-white text-DarkBlue text-xl sm:text-2xl lg:text-3xl font-bold mb-4">
            {translatedContent?.CaseTitle || "Loading..."}
          </h1>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            {isAuthorFound && (
              <span className="dark:text-gray-400 text-gray-500">
                <span className="font-medium">Author:</span> {translatedContent?.Author}
              </span>
            )}
            {isBenchFound && (
              <span className="dark:text-gray-400 text-gray-500">
                <span className="font-medium">Bench:</span> {translatedContent?.Bench}
              </span>
            )}
            {isCitations && (
              <span className="dark:text-gray-400 text-gray-500">
                <span className="font-medium">Citations:</span> {translatedContent?.Citations}
              </span>
            )}
          </div>
        </div>

        {/* Section Filters */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
          {caseData?.data?.Issues?.length > 0 && (
            <label className="flex items-center gap-2 cursor-pointer dark:bg-PrimaryGrayDark bg-SecondaryWhite px-4 py-2 rounded-xl border-2 dark:border-PrimaryGrayLight/30 border-TertiaryWhite hover:border-PrimaryBlue transition-colors">
              <input
                type="checkbox"
                className="w-4 h-4 accent-PrimaryBlue"
                checked={selectedSections.includes("Issues")}
                onChange={() => handleCheckboxChange("Issues")}
              />
              <span className="dark:text-white text-DarkBlue text-sm font-medium">Issues</span>
            </label>
          )}
          {caseData?.data?.Facts?.length > 0 && (
            <label className="flex items-center gap-2 cursor-pointer dark:bg-PrimaryGrayDark bg-SecondaryWhite px-4 py-2 rounded-xl border-2 dark:border-PrimaryGrayLight/30 border-TertiaryWhite hover:border-PrimaryBlue transition-colors">
              <input
                type="checkbox"
                className="w-4 h-4 accent-PrimaryBlue"
                checked={selectedSections.includes("Facts")}
                onChange={() => handleCheckboxChange("Facts")}
              />
              <span className="dark:text-white text-DarkBlue text-sm font-medium">Facts</span>
            </label>
          )}
          {caseData?.data?.Conclusions?.length > 0 && (
            <label className="flex items-center gap-2 cursor-pointer dark:bg-PrimaryGrayDark bg-SecondaryWhite px-4 py-2 rounded-xl border-2 dark:border-PrimaryGrayLight/30 border-TertiaryWhite hover:border-PrimaryBlue transition-colors">
              <input
                type="checkbox"
                className="w-4 h-4 accent-PrimaryBlue"
                checked={selectedSections.includes("Conclusions")}
                onChange={() => handleCheckboxChange("Conclusions")}
              />
              <span className="dark:text-white text-DarkBlue text-sm font-medium">Conclusions</span>
            </label>
          )}
        </div>

        {/* Generate Summary Button */}
        {!showSummary && (
          <div className="flex justify-center mb-8">
            <button
              onClick={handleGenerateSummary}
              disabled={!text || summaryLoading}
              className="px-8 py-3 bg-PrimaryBlue text-white rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 font-medium shadow-lg shadow-PrimaryBlue/20"
            >
              {summaryLoading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <BookOpen size={20} />
                  Generate Summary
                </>
              )}
            </button>
          </div>
        )}

        {/* Selected Sections Content */}
        {renderSelectedContent()}

        {/* Summary Section */}
        {showSummary && (
          <div className="space-y-6 mb-8">
            {/* Loading State */}
            {summaryLoading && (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 size={40} className="animate-spin text-PrimaryBlue mb-4" />
                <p className="dark:text-gray-400 text-gray-500">Analyzing document...</p>
              </div>
            )}

            {/* Summary */}
            {!summaryLoading && summary && (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-xl">
                    <FileText className="text-PrimaryBlue" size={24} />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold dark:text-white text-DarkBlue">
                    AI Summary
                  </h3>
                </div>
                <div className="dark:bg-PrimaryGrayDark bg-SecondaryWhite rounded-2xl p-4 sm:p-6 border dark:border-PrimaryGrayLight/30 border-TertiaryWhite">
                  <p className="dark:text-gray-300 text-gray-700 leading-relaxed text-sm sm:text-base">
                    {summary}
                  </p>
                </div>
              </div>
            )}

            {/* Legal Statutes */}
            {!summaryLoading && lsi && Object.keys(lsi).length > 0 && (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-xl">
                    <Scale className="text-PrimaryBlue" size={24} />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold dark:text-white text-DarkBlue">
                    Applicable Laws & Statutes
                  </h3>
                </div>
                <div className="space-y-3">
                  {Object.keys(lsi).map((key) => (
                    <div
                      key={key}
                      className="dark:bg-PrimaryGrayDark bg-SecondaryWhite rounded-2xl overflow-hidden border dark:border-PrimaryGrayLight/30 border-TertiaryWhite"
                    >
                      <button
                        onClick={() => toggleKey(key)}
                        className="w-full text-left p-4 flex items-center justify-between gap-3 hover:dark:bg-PrimaryGrayLight/30 hover:bg-TertiaryWhite transition-colors"
                      >
                        <span className="font-semibold dark:text-white text-DarkBlue text-sm">
                          {key}
                        </span>
                        <div
                          className={`p-1.5 rounded-lg dark:bg-PrimaryGrayLight bg-TertiaryWhite transition-transform duration-200 ${
                            selectedKey === key ? "rotate-180" : ""
                          }`}
                        >
                          <ChevronDown size={16} className="dark:text-gray-400 text-gray-600" />
                        </div>
                      </button>
                      <div
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${
                          selectedKey === key ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
                        }`}
                      >
                        <div className="px-4 pb-4 pt-0">
                          <div className="dark:bg-PrimaryGrayLight/50 bg-TertiaryWhite/50 rounded-xl p-4">
                            <p className="dark:text-gray-300 text-gray-700 text-sm leading-relaxed">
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

            {/* Similar Cases */}
            {!summaryLoading && paths && paths.length > 0 && (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-xl">
                    <FileText className="text-PrimaryBlue" size={24} />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold dark:text-white text-DarkBlue">
                    Similar Cases
                  </h3>
                </div>
                <div className="grid gap-3">
                  {paths.map((pathItem, index) => {
                    const caseTitle = typeof pathItem === "object" ? pathItem.case_title : pathItem;
                    const sourceUrl = typeof pathItem === "object" ? pathItem.source_url : pathItem;
                    const displayName = caseTitle || sourceUrl || `Case ${index + 1}`;

                    return (
                      <div
                        key={index}
                        className="dark:bg-PrimaryGrayDark bg-SecondaryWhite rounded-2xl p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 border dark:border-PrimaryGrayLight/30 border-TertiaryWhite hover:dark:bg-PrimaryGrayLight/30 hover:bg-TertiaryWhite transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <h5 className="dark:text-white text-DarkBlue font-semibold truncate text-sm">
                            {displayName}
                          </h5>
                          {typeof pathItem === "object" && pathItem.score && (
                            <div className="flex items-center gap-2 mt-2">
                              <div className="flex-1 max-w-[150px] h-2 bg-gray-200 dark:bg-PrimaryGrayLight rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-PrimaryBlue rounded-full"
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
                            const pathname =
                              typeof pathItem === "object"
                                ? (pathItem.source_url || pathItem.case_title || "").split(".")[0]
                                : pathItem.split(".")[0];
                            if (pathname) {
                              navigate(`/chat/${source.split("/")[0]}/source/${pathname}`);
                            }
                          }}
                          className="px-4 py-2.5 text-sm bg-PrimaryBlue text-white rounded-xl hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                        >
                          <img
                            src={chatTriangler}
                            alt=""
                            width={12}
                            height={10}
                            className="brightness-0 invert"
                          />
                          View
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PDF Viewer */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-xl">
              <FileText className="text-PrimaryBlue" size={24} />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold dark:text-white text-DarkBlue">
              Full Document
            </h3>
          </div>
          <div className="dark:bg-PrimaryGrayDark bg-SecondaryWhite rounded-2xl p-2 border dark:border-PrimaryGrayLight/30 border-TertiaryWhite">
            <iframe
              src={pdfUrl}
              className="w-full h-[60vh] sm:h-[70vh] lg:h-[80vh] border-none rounded-xl"
              title={`${source} PDF Document`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Casepdf;