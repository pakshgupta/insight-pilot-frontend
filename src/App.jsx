import Dashboard from "./components/Dashboard";
import DatasetsContextProvider from "./contexts/DatasetsContextProvider";

const App = () => {
  return (
    <>
      <DatasetsContextProvider>
        <Dashboard />
      </DatasetsContextProvider>
    </>
  );
};

export default App;
