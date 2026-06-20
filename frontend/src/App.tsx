import React, { useState, useEffect } from 'react';
import { api, Todo } from './services/api';
import * as Icons from './components/Icons';

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check health and load todos
  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const isOnline = await api.checkHealth();
      setBackendOnline(isOnline);
      if (isOnline) {
        const fetchedTodos = await api.getTodos();
        setTodos(fetchedTodos);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to connect to backend api');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      setError(null);
      const newTodo = await api.createTodo({
        title: title.trim(),
        description: description.trim() || undefined,
      });
      setTodos((prev) => [newTodo, ...prev]);
      setTitle('');
      setDescription('');
    } catch (err: any) {
      setError(err.message || 'Failed to create item');
    }
  };

  const handleToggleTodo = async (id: number, currentStatus: boolean) => {
    setActionLoading(id);
    try {
      setError(null);
      const updated = await api.updateTodo(id, { completed: !currentStatus });
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? updated : t))
      );
    } catch (err: any) {
      setError(err.message || 'Failed to update item');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteTodo = async (id: number) => {
    setActionLoading(id);
    try {
      setError(null);
      await api.deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete item');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navbar / Header */}
      <header className="glass-panel" style={{
        margin: '1.5rem',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderRadius: 'var(--radius-lg)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="animate-float" style={{
            background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--secondary)) 100%)',
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
          }}>
            <Icons.Sparkles size={22} style={{ color: 'white' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
              ANTIGRAVITY<span className="text-gradient" style={{ fontWeight: 500 }}>_STARTER_KIT</span>
            </h1>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button 
            onClick={loadData} 
            className="btn-secondary" 
            style={{ padding: '0.5rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title="Refresh backend status"
          >
            <Icons.Refresh size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          
          {backendOnline === null ? (
            <span className="badge badge-warning">Checking Backend...</span>
          ) : backendOnline ? (
            <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '6px', height: '6px', backgroundColor: '#4ade80', borderRadius: '50%' }}></span>
              FastAPI Online
            </span>
          ) : (
            <span className="badge badge-error" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '6px', height: '6px', backgroundColor: '#f87171', borderRadius: '50%' }}></span>
              FastAPI Offline
            </span>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="container animate-fade-in" style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: '2rem' }}>
        
        {/* Left Column: Vibe Coding Instructions & Standards */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h2 className="text-gradient" style={{ fontSize: '1.8rem', marginBottom: '0.75rem', fontWeight: 800 }}>
              Tomorrow's Vibe Coding Blueprint
            </h2>
            <p style={{ color: 'hsl(var(--text-secondary))', marginBottom: '1.5rem', fontSize: '0.95rem', lineHeight: '1.6' }}>
              This workspace is pre-configured with rules in <code style={{ color: '#c084fc' }}>.agents/AGENTS.md</code> to guide Antigravity (your AI coding assistant) directly from a raw problem statement to a finished, stylized, and pitched product.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ 
                  backgroundColor: 'hsl(var(--primary) / 0.1)', 
                  border: '1px solid hsl(var(--primary) / 0.3)',
                  color: 'hsl(var(--primary))',
                  fontWeight: 'bold', 
                  borderRadius: '50%', 
                  width: '28px', 
                  height: '28px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  flexShrink: 0 
                }}>1</div>
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '0.25rem' }}>Provide the Problem Statement</h4>
                  <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.85rem', lineHeight: '1.4' }}>
                    Type your raw problem statement in the chat. Antigravity will automatically analyze it and pitch 3 creative solutions.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ 
                  backgroundColor: 'hsl(var(--secondary) / 0.1)', 
                  border: '1px solid hsl(var(--secondary) / 0.3)',
                  color: 'hsl(var(--secondary))',
                  fontWeight: 'bold', 
                  borderRadius: '50%', 
                  width: '28px', 
                  height: '28px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  flexShrink: 0 
                }}>2</div>
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '0.25rem' }}>Build the PRD & Mockups</h4>
                  <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.85rem', lineHeight: '1.4' }}>
                    Select an idea, and Antigravity will draft a Product Requirement Document (<code style={{ color: '#c084fc' }}>PRD.md</code>) and draft high-fidelity visual mockups using AI image generation.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ 
                  backgroundColor: 'hsl(var(--success) / 0.1)', 
                  border: '1px solid hsl(var(--success) / 0.3)',
                  color: '#4ade80',
                  fontWeight: 'bold', 
                  borderRadius: '50%', 
                  width: '28px', 
                  height: '28px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  flexShrink: 0 
                }}>3</div>
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '0.25rem' }}>Auto-Generation (Vibe Code)</h4>
                  <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.85rem', lineHeight: '1.4' }}>
                    Antigravity will create SQLAlchemy SQLite tables, design Pydantic routers, build React components, style them beautifully, and wire up the API.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ 
                  backgroundColor: 'hsl(var(--primary) / 0.1)', 
                  border: '1px solid hsl(var(--primary) / 0.3)',
                  color: '#c084fc',
                  fontWeight: 'bold', 
                  borderRadius: '50%', 
                  width: '28px', 
                  height: '28px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  flexShrink: 0 
                }}>4</div>
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '0.25rem' }}>Asset Kit & Presentation</h4>
                  <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.85rem', lineHeight: '1.4' }}>
                    Finally, Antigravity generates a product name, logo design, developer docs, and a pitch deck to make your project ready to present!
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Standards & Guidelines Box */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', borderLeft: '4px solid hsl(var(--primary))' }}>
            <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Icons.Database size={18} style={{ color: 'hsl(var(--primary))' }} />
              Workspace Specifications
            </h3>
            <ul style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.85rem', paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li><strong>Frontend:</strong> React 19 + TypeScript + Vite + HSL-based Custom Styling.</li>
              <li><strong>Backend:</strong> Python FastAPI + SQLAlchemy + Uvicorn server.</li>
              <li><strong>Database:</strong> SQLite database (<code style={{ color: '#c084fc' }}>sql_app.db</code>) with models auto-sync.</li>
              <li><strong>CORS:</strong> Setup for frontend port 5173.</li>
            </ul>
          </div>
        </section>

        {/* Right Column: Database Connectivity Verification & Live Interactive Panel */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Icons.Activity size={20} className={backendOnline ? 'animate-pulse-glow' : ''} style={{ color: backendOnline ? '#4ade80' : 'hsl(var(--text-muted))' }} />
                  Database Connectivity Sandbox
                </h3>
                <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                  Test your SQLite connection. Items written here are synced instantly to the local SQLite database.
                </p>
              </div>
            </div>

            {error && (
              <div className="badge-error" style={{ padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.85rem', width: '100%', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ fontWeight: 'bold' }}>Error:</span> {error}
              </div>
            )}

            {/* Todo Input Form */}
            <form onSubmit={handleAddTodo} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <input 
                type="text" 
                placeholder="Title (e.g. Set up routing...)" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)}
                disabled={!backendOnline}
              />
              <input 
                type="text" 
                placeholder="Description (optional)" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)}
                disabled={!backendOnline}
              />
              <button 
                type="submit" 
                className="btn-primary" 
                style={{ width: '100%', padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                disabled={!backendOnline || !title.trim()}
              >
                <Icons.Plus size={18} />
                Create SQLite Entry
              </button>
            </form>

            <div style={{ borderTop: '1px solid hsl(var(--border-color))', paddingTop: '1rem' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'hsl(var(--text-secondary))', marginBottom: '1rem' }}>
                Active SQLite Rows ({todos.length})
              </h4>

              {!backendOnline ? (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'hsl(var(--text-muted))', fontSize: '0.9rem', border: '1px dashed hsl(var(--border-color))', borderRadius: 'var(--radius-md)' }}>
                  <Icons.Database size={32} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
                  <p>Start the FastAPI backend to load active database entries.</p>
                </div>
              ) : todos.length === 0 ? (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'hsl(var(--text-muted))', fontSize: '0.9rem', border: '1px dashed hsl(var(--border-color))', borderRadius: 'var(--radius-md)' }}>
                  <p>Database is empty. Create your first row above!</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '350px', overflowY: 'auto', paddingRight: '4px' }}>
                  {todos.map((todo) => (
                    <div 
                      key={todo.id} 
                      className="glass-panel" 
                      style={{ 
                        padding: '1rem', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between',
                        borderColor: todo.completed ? 'hsl(var(--success) / 0.2)' : 'hsl(var(--border-color))',
                        background: todo.completed ? 'rgba(74, 222, 128, 0.02)' : 'rgba(12, 17, 29, 0.3)',
                        opacity: actionLoading === todo.id ? 0.6 : 1
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: 0 }}>
                        <button 
                          onClick={() => handleToggleTodo(todo.id, todo.completed)}
                          style={{ 
                            background: 'transparent',
                            color: todo.completed ? '#4ade80' : 'hsl(var(--text-muted))',
                            border: '1px solid',
                            borderColor: todo.completed ? '#4ade80' : 'hsl(var(--border-color))',
                            borderRadius: '50%',
                            width: '22px',
                            height: '22px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                          disabled={actionLoading === todo.id}
                        >
                          {todo.completed && <Icons.Check size={12} />}
                        </button>
                        <div style={{ minWidth: 0 }}>
                          <p style={{ 
                            fontSize: '0.95rem', 
                            fontWeight: 500,
                            textDecoration: todo.completed ? 'line-through' : 'none',
                            color: todo.completed ? 'hsl(var(--text-muted))' : 'hsl(var(--text-primary))',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}>
                            {todo.title}
                          </p>
                          {todo.description && (
                            <p style={{ 
                              fontSize: '0.8rem', 
                              color: 'hsl(var(--text-secondary))',
                              marginTop: '0.15rem',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}>
                              {todo.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <button 
                        onClick={() => handleDeleteTodo(todo.id)}
                        className="btn-secondary" 
                        style={{ 
                          padding: '0.35rem', 
                          borderRadius: 'var(--radius-sm)', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          color: '#f87171',
                          borderColor: 'transparent'
                        }}
                        disabled={actionLoading === todo.id}
                      >
                        <Icons.Trash size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="glass-panel" style={{
        margin: '1.5rem',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderRadius: 'var(--radius-md)',
        fontSize: '0.8rem',
        color: 'hsl(var(--text-secondary))'
      }}>
        <div>
          <span>Workspace Root: </span>
          <code style={{ color: '#c084fc' }}>/antigravity-starter-kit</code>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <span>Frontend: <code style={{ color: '#c084fc' }}>localhost:5173</code></span>
          <span>FastAPI Swagger: <code style={{ color: '#c084fc' }}>localhost:8000/docs</code></span>
        </div>
      </footer>
    </div>
  );
}

export default App;
