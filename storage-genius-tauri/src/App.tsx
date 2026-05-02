import { Titlebar } from './components/Titlebar';
import { Sidebar } from './components/Sidebar';
import { ScanScreen } from './components/ScanScreen';
import { Overview } from './components/Overview';
import { Recommendations } from './components/Recommendations';
import { Categories } from './components/Categories';
import { LargeFiles } from './components/LargeFiles';
import { Applications } from './components/Applications';
import { useStorageScanner } from './hooks/useStorageScanner';
import { tauriInvoke } from './lib/tauri';
import { getRecommendations } from './lib/utils';
import { useEffect, useRef } from 'react';

function App() {
  const scanner = useStorageScanner();
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to top when view changes
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [scanner.view]);

  const openFile = async (path: string) => {
    try {
      await tauriInvoke('open_in_explorer', { path });
    } catch (e) {
      console.error(e);
    }
  };

  const recs = getRecommendations(scanner.tempInfo, scanner.recycleBin, scanner.oldDownloads, scanner.duplicates, scanner.largeFiles);

  const renderMain = () => {
    if (scanner.isScanning) {
      return <ScanScreen progress={scanner.scanProgress} status={scanner.scanStatus} />;
    }

    switch (scanner.view) {
      case 'overview':
        return (
          <Overview 
            systemInfo={scanner.systemInfo}
            drive={scanner.selectedDrive}
            categories={scanner.categories}
            largeFiles={scanner.largeFiles}
            tempInfo={scanner.tempInfo}
            recycleBin={scanner.recycleBin}
            oldDownloads={scanner.oldDownloads}
            duplicates={scanner.duplicates}
            installedApps={scanner.installedApps}
            setView={scanner.setView}
            quickCleanTemp={scanner.quickCleanTemp}
            quickEmptyBin={scanner.quickEmptyBin}
            openFile={openFile}
          />
        );
      case 'recommendations':
        return (
          <Recommendations 
            tempInfo={scanner.tempInfo}
            recycleBin={scanner.recycleBin}
            oldDownloads={scanner.oldDownloads}
            duplicates={scanner.duplicates}
            largeFiles={scanner.largeFiles}
            selected={scanner.selected}
            expanded={scanner.expanded}
            toggleSelect={scanner.toggleSelect}
            toggleExpand={(id) => scanner.setExpanded(scanner.expanded === id ? null : id)}
            selectSafe={scanner.selectSafe}
            executeClean={scanner.executeClean}
            openFile={openFile}
          />
        );
      case 'categories':
        return <Categories categories={scanner.categories} drive={scanner.selectedDrive} openFile={openFile} />;
      case 'large-files':
        return <LargeFiles files={scanner.largeFiles} openFile={openFile} deleteOne={scanner.deleteOne} />;
      case 'apps':
        return (
          <Applications
            apps={scanner.installedApps}
            uninstallApp={scanner.uninstallApp}
            cleanAppCache={scanner.cleanAppCache}
            refreshApps={scanner.refreshApps}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Titlebar />
      <div className="flex h-[calc(100vh-40px)]">
        <Sidebar 
          view={scanner.view} 
          setView={scanner.setView}
          drives={scanner.drives}
          selectedDrive={scanner.selectedDrive}
          setSelectedDrive={scanner.setSelectedDrive}
          totalFreed={scanner.totalFreed}
          recsCount={recs.length}
          largeFilesCount={scanner.largeFiles.length}
        />
        <main ref={mainRef} className="flex-1 overflow-y-auto p-[28px_34px]">
          {renderMain()}
        </main>
      </div>
    </>
  );
}

export default App;
