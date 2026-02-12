interface Props {
  cameraActive: boolean;
  cameraError: string | null;
  locationLat: number | null;
  locationLon: number | null;
  locationError: string | null;
  modelLoaded: boolean;
  modelLoading: boolean;
  modelError: string | null;
  vesselCount: number;
  boatDetected: boolean;
  useMockData: boolean;
}

export function StatusBar({
  cameraActive,
  cameraError,
  locationLat,
  locationLon,
  locationError,
  modelLoaded,
  modelLoading,
  modelError,
  vesselCount,
  boatDetected,
  useMockData,
}: Props) {
  return (
    <div className="status-bar">
      <div className="status-items">
        <div className={`status-item ${cameraActive ? 'status-ok' : cameraError ? 'status-error' : 'status-off'}`}>
          <span className="status-dot" />
          <span>Camera {cameraActive ? 'ON' : cameraError ? 'Error' : 'OFF'}</span>
        </div>

        <div className={`status-item ${locationLat ? 'status-ok' : locationError ? 'status-error' : 'status-pending'}`}>
          <span className="status-dot" />
          <span>
            {locationLat
              ? `${locationLat.toFixed(4)}, ${locationLon?.toFixed(4)}`
              : locationError
                ? 'No location'
                : 'Getting location...'}
          </span>
        </div>

        <div className={`status-item ${modelLoaded ? 'status-ok' : modelError ? 'status-error' : modelLoading ? 'status-pending' : 'status-off'}`}>
          <span className="status-dot" />
          <span>
            {modelLoaded
              ? 'Model ready'
              : modelLoading
                ? 'Loading model...'
                : modelError
                  ? 'Model error'
                  : 'Model idle'}
          </span>
        </div>

        <div className={`status-item ${boatDetected ? 'status-ok' : 'status-off'}`}>
          <span className="status-dot" />
          <span>{boatDetected ? 'Boat detected!' : 'No boat'}</span>
        </div>

        <div className="status-item status-info">
          <span>{vesselCount} vessel{vesselCount !== 1 ? 's' : ''} nearby</span>
        </div>

        {useMockData && (
          <div className="status-item status-mock">
            <span>MOCK DATA</span>
          </div>
        )}
      </div>
    </div>
  );
}
