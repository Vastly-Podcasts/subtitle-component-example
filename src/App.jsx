import React, { useState, useMemo } from 'react';
import { Subtitles, useUpdatePersistentSubtitleConfig, useRefreshSubtitlesComponent } from '@overlap/subtitles';
import { testWords } from './constants/testWords';
import { useAnimationFrame } from './hooks/useAnimationFrame';
import { backgroundStyle } from './styles/common';
import './App.css';

export const ApiTest = () => {
  const [apiKey, setApiKey] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [clipId, setClipId] = useState('');
  const [styleConfigInput, setStyleConfigInput] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [updateConfigInput, setUpdateConfigInput] = useState('');
  const [updateStatus, setUpdateStatus] = useState('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isRefreshingComponent, setIsRefreshingComponent] = useState(false);
  const fps = 30;
  
  const maxTime = Math.max(...testWords.map(word => word.end));

  useAnimationFrame(isPlaying ? setCurrentTime : () => {}, testWords);
  
  // Check if all API credentials are provided
  const shouldUseHooks = Boolean(apiKey && companyId && clipId);
  
  // Always call hooks unconditionally (Rules of Hooks)
  // Use empty strings when credentials aren't available
  const { updateConfig } = useUpdatePersistentSubtitleConfig({ 
    apiKey: apiKey || '', 
    companyId: companyId || '', 
    clipId: clipId || '' 
  });
    
  const { refresh, isRefreshing, lastRefreshedConfig } = useRefreshSubtitlesComponent({ 
    apiKey: apiKey || '', 
    companyId: companyId || '', 
    clipId: clipId || '',
    onConfigRefreshed: (config) => {
      // Trigger a refetch in the Subtitles component after remounting
      setRefreshTrigger(prev => prev + 1);
      // Wait a bit before showing component again to ensure clean remount
      setTimeout(() => {
        setIsRefreshingComponent(false);
        setUpdateStatus('✅ Config refreshed successfully!');
        setTimeout(() => setUpdateStatus(''), 3000);
      }, 100);
    }
  });
  
  const handleTimeChange = (e) => {
    setCurrentTime(parseFloat(e.target.value));
  };
  
  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };
  
  // Handler for updating config
  const handleUpdateConfig = async () => {
    if (!shouldUseHooks) {
      setUpdateStatus('❌ Please provide API credentials first');
      setTimeout(() => setUpdateStatus(''), 3000);
      return;
    }
    
    try {
      const configUpdate = JSON.parse(updateConfigInput);
      setUpdateStatus('⏳ Updating config...');
      await updateConfig(configUpdate);
      setUpdateStatus('✅ Config updated successfully!');
      setTimeout(() => setUpdateStatus(''), 3000);
    } catch (error) {
      setUpdateStatus(`❌ Error: ${error.message}`);
      setTimeout(() => setUpdateStatus(''), 5000);
    }
  };
  
  // Handler for refreshing config
  const handleRefreshConfig = async () => {
    if (!shouldUseHooks) {
      setUpdateStatus('❌ Please provide API credentials first');
      setTimeout(() => setUpdateStatus(''), 3000);
      return;
    }
    
    try {
      setUpdateStatus('⏳ Refreshing config...');
      // Unmount the component first
      setIsRefreshingComponent(true);
      await refresh();
      // Success message is handled by onConfigRefreshed callback
    } catch (error) {
      setIsRefreshingComponent(false);
      setUpdateStatus(`❌ Error: ${error.message}`);
      setTimeout(() => setUpdateStatus(''), 5000);
    }
  };
  
  // Quick update functions for common properties
  const quickUpdateFontSize = async (size) => {
    if (!shouldUseHooks) return;
    try {
      setUpdateStatus('⏳ Updating font size...');
      await updateConfig({ fontSize: `${size}px` });
      setUpdateStatus(`✅ Font size updated to ${size}px`);
      setTimeout(() => setUpdateStatus(''), 3000);
    } catch (error) {
      setUpdateStatus(`❌ Error: ${error.message}`);
      setTimeout(() => setUpdateStatus(''), 5000);
    }
  };
  
  const quickUpdateColor = async (color) => {
    if (!shouldUseHooks) return;
    try {
      setUpdateStatus('⏳ Updating color...');
      await updateConfig({ fontColor: color });
      setUpdateStatus(`✅ Color updated to ${color}`);
      setTimeout(() => setUpdateStatus(''), 3000);
    } catch (error) {
      setUpdateStatus(`❌ Error: ${error.message}`);
      setTimeout(() => setUpdateStatus(''), 5000);
    }
  };

  // Default style config for fallback (when API fields are empty)
  const defaultStyleConfig = {
    name: 'Default Test',
    captionPosition: "bottom",
    amplifiedColor: "#ffffff",
    amplifySpokenWords: true,
    fontFamily: "Arial",
    fontWeight: "bold",
    fontColor: "#ffffff",
    fontSize: "24px",
    textCase: "normal",
    outlineColor: "#000000",
    outlineWidth: "2px",
    shadowColor: "#000000",
    shadowBlur: "4px",
    shadowOffsetX: "2px",
    shadowOffsetY: "2px",
    backgroundColor: "#000000",
    backgroundOpacity: 0.7,
    textAlign: "center",
    animationStyle: "fade"
  };

  // Parse custom styleConfig if provided - memoized to only run when styleConfigInput changes
  const activeStyleConfig = useMemo(() => {
    if (styleConfigInput.trim()) {
      try {
        const parsedConfig = JSON.parse(styleConfigInput);
        return parsedConfig;
      } catch (error) {
        console.error('Invalid JSON in styleConfig:', error);
        return null; // Return null on JSON parsing error
      }
    }
    return null; // Return null when no custom config is provided
  }, [styleConfigInput]);

  return (
    <div style={{ 
      padding: '10px',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
    }}>
      <h2 style={{ textAlign: 'center', marginBottom: '15px' }}>API Configuration Test</h2>
      
      <div style={{
        display: 'flex',
        gap: '20px',
        maxWidth: '1000px',
        margin: '0 auto',
        alignItems: 'flex-start'
      }}>
        {/* Left Side - Preview */}
        <div style={{ flex: 1 }}>
          <h3 style={{ textAlign: 'center', marginBottom: '10px' }}>Subtitle Preview</h3>
          <div style={{
            width: '480px',
            height: '270px', // 16:9 aspect ratio
            margin: '0 auto',
            ...backgroundStyle,
            borderRadius: '12px',
            overflow: 'hidden',
            position: 'relative'
          }}>
            {!isRefreshingComponent && (
              <Subtitles
                key={refreshTrigger}
                words={testWords}
                styleConfig={activeStyleConfig}
                x={1920/2}
                y={1080/2}
                currentFrame={Math.floor(currentTime * fps)}
                currentTime={currentTime}
                fps={fps}
                maxCharsPerLine={12}
                lineCount={1}
                highlightWordsColor="#ff0000"
                width={1920}
                height={1080}
                apiKey={apiKey || undefined}
                companyId={companyId || undefined}
                clipId={clipId || undefined}
                refreshTrigger={refreshTrigger}
              />
            )}
          </div>
          
          {/* Time Slider Controls */}
          <div style={{
            marginTop: '10px',
            padding: '15px',
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            maxWidth: '480px',
            margin: '10px auto 0 auto'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <button
                onClick={togglePlayPause}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#4CAF50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}
              >
                {isPlaying ? '⏸️ Pause' : '▶️ Play'}
              </button>
              <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#333', minWidth: '120px' }}>
                Time: {currentTime.toFixed(2)}s / {maxTime.toFixed(2)}s
              </span>
            </div>
            <input
              type="range"
              min="0"
              max={maxTime}
              step="0.01"
              value={currentTime}
              onChange={handleTimeChange}
              style={{
                width: '100%',
                height: '8px',
                borderRadius: '4px',
                outline: 'none',
                cursor: 'pointer'
              }}
            />
          </div>
          
          {/* Status indicator */}
          <div style={{ 
            marginTop: '10px', 
            padding: '10px', 
            backgroundColor: 'white', 
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            maxWidth: '480px',
            margin: '10px auto 0 auto'
          }}>
            <p style={{ margin: 0, fontSize: '14px', color: '#666', textAlign: 'center' }}>
              <strong>Status:</strong> {
                apiKey && companyId && clipId 
                  ? '🌐 Fetching config from API'
                  : styleConfigInput.trim()
                    ? ((() => {
                        try {
                          JSON.parse(styleConfigInput);
                          return '🎨 Using custom styleConfig';
                        } catch {
                          return '❌ Invalid JSON - nothing displayed';
                        }
                      })())
                    : '⚪ No config provided - nothing displayed'
              }
            </p>
          </div>
        </div>

        {/* Right Side - API Configuration */}
        <div style={{ flex: 1, maxWidth: '350px' }}>
          <div style={{
            backgroundColor: 'white',
            padding: '15px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ marginBottom: '12px', marginTop: 0 }}>API Configuration</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px' }}>
                  API Key:
                </label>
                <input
                  type="text"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter your API key"
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '13px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px' }}>
                  Company ID:
                </label>
                <input
                  type="text"
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                  placeholder="Enter company ID"
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '13px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px' }}>
                  Clip ID:
                </label>
                <input
                  type="text"
                  value={clipId}
                  onChange={(e) => setClipId(e.target.value)}
                  placeholder="Enter clip ID"
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '13px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Custom StyleConfig */}
          <div style={{
            backgroundColor: 'white',
            padding: '15px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            marginTop: '10px'
          }}>
            <h3 style={{ marginBottom: '12px', marginTop: 0 }}>Custom StyleConfig (Optional)</h3>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px' }}>
                JSON StyleConfig:
              </label>
              <textarea
                value={styleConfigInput}
                onChange={(e) => setStyleConfigInput(e.target.value)}
                placeholder={`{\n  "fontFamily": "Arial",\n  "fontSize": "28px",\n  "fontColor": "#ffffff",\n  "backgroundColor": "#000000",\n  "animationStyle": "fade"\n}`}
                style={{
                  width: '100%',
                  height: '120px',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontFamily: 'monospace',
                  boxSizing: 'border-box',
                  resize: 'vertical'
                }}
              />
              <div style={{ 
                marginTop: '5px', 
                fontSize: '11px', 
                color: styleConfigInput.trim() ? (
                  (() => {
                    try {
                      JSON.parse(styleConfigInput);
                      return '#4CAF50';
                    } catch {
                      return '#f44336';
                    }
                  })()
                ) : '#666',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>
                  {styleConfigInput.trim() ? (
                    (() => {
                      try {
                        JSON.parse(styleConfigInput);
                        return '✅ Valid JSON';
                      } catch (error) {
                        return `❌ Invalid JSON: ${error instanceof Error ? error.message : 'Unknown error'}`;
                      }
                    })()
                  ) : 'Enter JSON configuration to display subtitles'}
                </span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button
                    onClick={() => setStyleConfigInput(JSON.stringify(defaultStyleConfig, null, 2))}
                    style={{
                      fontSize: '10px',
                      padding: '2px 6px',
                      backgroundColor: '#f0f0f0',
                      border: '1px solid #ddd',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      color: '#666'
                    }}
                  >
                    Load Example
                  </button>
                  {styleConfigInput.trim() && (
                    <button
                      onClick={() => setStyleConfigInput('')}
                      style={{
                        fontSize: '10px',
                        padding: '2px 6px',
                        backgroundColor: '#f44336',
                        border: '1px solid #d32f2f',
                        borderRadius: '3px',
                        cursor: 'pointer',
                        color: 'white'
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Hook Controls - Update & Refresh */}
          {shouldUseHooks && (
            <div style={{
              backgroundColor: 'white',
              padding: '15px',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              marginTop: '10px'
            }}>
              <h3 style={{ marginBottom: '12px', marginTop: 0 }}>🔧 Update & Refresh Hooks</h3>
              
              {/* Status Message */}
              {updateStatus && (
                <div style={{
                  padding: '8px',
                  borderRadius: '4px',
                  marginBottom: '12px',
                  backgroundColor: updateStatus.startsWith('✅') ? '#e8f5e9' : 
                                   updateStatus.startsWith('❌') ? '#ffebee' : '#fff3e0',
                  color: updateStatus.startsWith('✅') ? '#2e7d32' : 
                         updateStatus.startsWith('❌') ? '#c62828' : '#e65100',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  textAlign: 'center'
                }}>
                  {updateStatus}
                </div>
              )}
              
              {/* Refresh Button */}
              <div style={{ marginBottom: '15px' }}>
                <button
                  onClick={handleRefreshConfig}
                  disabled={isRefreshing}
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: isRefreshing ? '#ccc' : '#2196F3',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: isRefreshing ? 'not-allowed' : 'pointer',
                    fontWeight: 'bold',
                    fontSize: '14px'
                  }}
                >
                  {isRefreshing ? '⏳ Refreshing...' : '🔄 Refresh Config from Database'}
                </button>
              </div>
              
              {/* Quick Update Buttons */}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px' }}>
                  Quick Updates:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    onClick={() => quickUpdateFontSize(20)}
                    style={{
                      padding: '8px',
                      backgroundColor: '#4CAF50',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    Font: 20px
                  </button>
                  <button
                    onClick={() => quickUpdateFontSize(32)}
                    style={{
                      padding: '8px',
                      backgroundColor: '#4CAF50',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    Font: 32px
                  </button>
                  <button
                    onClick={() => quickUpdateColor('#FF0000')}
                    style={{
                      padding: '8px',
                      backgroundColor: '#FF5722',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    Red Text
                  </button>
                  <button
                    onClick={() => quickUpdateColor('#00FF00')}
                    style={{
                      padding: '8px',
                      backgroundColor: '#8BC34A',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    Green Text
                  </button>
                </div>
              </div>
              
              {/* Custom Update */}
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px' }}>
                  Custom Update (JSON):
                </label>
                <textarea
                  value={updateConfigInput}
                  onChange={(e) => setUpdateConfigInput(e.target.value)}
                  placeholder={`{\n  "fontSize": "28px",\n  "fontColor": "#ffffff"\n}`}
                  style={{
                    width: '100%',
                    height: '80px',
                    padding: '8px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontFamily: 'monospace',
                    boxSizing: 'border-box',
                    resize: 'vertical'
                  }}
                />
                <button
                  onClick={handleUpdateConfig}
                  style={{
                    width: '100%',
                    marginTop: '8px',
                    padding: '8px',
                    backgroundColor: '#FF9800',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '13px'
                  }}
                >
                  💾 Update Config in Database
                </button>
              </div>
              
              {/* Last Refreshed Config Display */}
              {lastRefreshedConfig && (
                <div style={{ marginTop: '12px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px' }}>
                    Last Refreshed Config:
                  </label>
                  <pre style={{
                    backgroundColor: '#f5f5f5',
                    padding: '8px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    maxHeight: '150px',
                    overflow: 'auto',
                    margin: 0,
                    border: '1px solid #ddd'
                  }}>
                    {JSON.stringify(lastRefreshedConfig, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Instructions */}
          <div style={{
            backgroundColor: 'white',
            padding: '12px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            marginTop: '10px'
          }}>
            <h4 style={{ marginBottom: '8px', marginTop: 0 }}>Instructions:</h4>
            <ol style={{ fontSize: '12px', lineHeight: '1.4', paddingLeft: '16px', margin: 0 }}>
              <li><strong>API Test:</strong> Fill all API fields to fetch config from server</li>
              <li><strong>Custom Config:</strong> Enter JSON in styleConfig textarea to test custom styling</li>
              <li><strong>Priority:</strong> API config overrides custom config when available</li>
              <li><strong>Update Hook:</strong> Use the update section to modify config in database</li>
              <li><strong>Refresh Hook:</strong> Click refresh to refetch the latest config</li>
              <li>Invalid JSON or empty config will result in nothing being displayed</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiTest;
