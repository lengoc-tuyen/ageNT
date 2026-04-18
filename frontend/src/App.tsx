import ChatPanel from "./components/Chat/ChatPanel";
import SplitLayout from "./components/Layout/SplitLayout";
import PDFReader from "./components/PDFViewer/PDFReader";

function App() {
  return <SplitLayout left={<PDFReader />} right={<ChatPanel />} />;
}

export default App;
