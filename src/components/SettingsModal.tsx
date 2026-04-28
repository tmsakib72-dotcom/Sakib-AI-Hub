import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Settings, User, Briefcase, CheckSquare, Palette, Shield, StickyNote, Trash2, Plus, Edit2 } from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tab = 'profile' | 'projects' | 'tasks' | 'notes' | 'appearance' | 'data';

interface Task {
  id: string;
  title: string;
  done: boolean;
}

interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
}

interface SettingsNote {
  id: string;
  content: string;
  createdAt: string;
}

const DEFAULT_TASKS: Task[] = [
  { id: "1", title: "Morning Prayer", done: true },
  { id: "2", title: "Daily Coding Practice", done: false },
  { id: "3", title: "Math Revision", done: false },
];

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState("");
  const [editingTaskDone, setEditingTaskDone] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingProjectName, setEditingProjectName] = useState("");
  const [editingProjectDesc, setEditingProjectDesc] = useState("");

  const [notes, setNotes] = useState<SettingsNote[]>([]);
  const [newNoteContent, setNewNoteContent] = useState("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteContent, setEditingNoteContent] = useState("");

  useEffect(() => {
    if (document.documentElement.classList.contains('light-theme')) {
      setTheme('light');
    }
  }, [isOpen]);

  useEffect(() => {
    const loadTasksAndProjects = () => {
      const savedTasks = localStorage.getItem('sakib_daily_tasks');
      if (savedTasks) {
        try { setTasks(JSON.parse(savedTasks)); } catch { setTasks(DEFAULT_TASKS); }
      } else {
        setTasks(DEFAULT_TASKS);
      }

      const savedProjects = localStorage.getItem('sakib_projects');
      if (savedProjects) {
        try { setProjects(JSON.parse(savedProjects)); } catch {
          setProjects([{ id: "1", name: "Neha Study Tracker", description: "Website for sister to track studies and projects.", status: "Deployed" }]);
        }
      } else {
        setProjects([
          { id: "1", name: "Neha Study Tracker", description: "Website for sister to track studies and projects.", status: "Deployed" }
        ]);
      }

      const savedNotes = localStorage.getItem('sakib_settings_notes');
      if (savedNotes) {
        try { setNotes(JSON.parse(savedNotes)); } catch {
          setNotes([{ id: "1", content: "My first saved note about studying English.", createdAt: new Date().toISOString() }]);
        }
      } else {
        setNotes([
          { id: "1", content: "My first saved note about studying English.", createdAt: new Date().toISOString() }
        ]);
      }
    };
    
    loadTasksAndProjects();
    window.addEventListener('sakib_tasks_updated', loadTasksAndProjects);
    return () => window.removeEventListener('sakib_tasks_updated', loadTasksAndProjects);
  }, []);

  const changeTheme = (newTheme: 'dark' | 'light') => {
    setTheme(newTheme);
    if (newTheme === 'light') {
      document.documentElement.classList.add('light-theme');
    } else {
      document.documentElement.classList.remove('light-theme');
    }
  };

  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem('sakib_daily_tasks', JSON.stringify(newTasks));
  };

  const toggleTask = (id: string) => {
    saveTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const addTask = () => {
    if (!newTaskTitle.trim()) return;
    saveTasks([...tasks, { id: Date.now().toString(), title: newTaskTitle.trim(), done: false }]);
    setNewTaskTitle("");
    setIsAddingTask(false);
  };

  const startEditingTask = (task: Task) => {
    setEditingTaskId(task.id);
    setEditingTaskTitle(task.title);
    setEditingTaskDone(task.done);
  };

  const saveEditedTask = () => {
    if (!editingTaskId || !editingTaskTitle.trim()) return;
    saveTasks(tasks.map(t => t.id === editingTaskId ? { ...t, title: editingTaskTitle.trim(), done: editingTaskDone } : t));
    setEditingTaskId(null);
    setEditingTaskTitle("");
    setEditingTaskDone(false);
  };

  const cancelEditingTask = () => {
    setEditingTaskId(null);
    setEditingTaskTitle("");
    setEditingTaskDone(false);
  };

  const deleteTask = (id: string) => {
    saveTasks(tasks.filter(t => t.id !== id));
  };

  const saveProjects = (newProjects: Project[]) => {
    setProjects(newProjects);
    localStorage.setItem('sakib_projects', JSON.stringify(newProjects));
  };

  const addProject = () => {
    if (!newProjectName.trim()) return;
    saveProjects([...projects, { id: Date.now().toString(), name: newProjectName.trim(), description: newProjectDesc.trim(), status: "Active" }]);
    setNewProjectName("");
    setNewProjectDesc("");
    setIsAddingProject(false);
  };

  const startEditingProject = (project: Project) => {
    setEditingProjectId(project.id);
    setEditingProjectName(project.name);
    setEditingProjectDesc(project.description);
  };

  const saveEditedProject = () => {
    if (!editingProjectId || !editingProjectName.trim()) return;
    saveProjects(projects.map(p => p.id === editingProjectId ? { ...p, name: editingProjectName.trim(), description: editingProjectDesc.trim() } : p));
    setEditingProjectId(null);
    setEditingProjectName("");
    setEditingProjectDesc("");
  };

  const cancelEditingProject = () => {
    setEditingProjectId(null);
    setEditingProjectName("");
    setEditingProjectDesc("");
  };

  const deleteProject = (id: string) => {
    saveProjects(projects.filter(p => p.id !== id));
  };

  const saveNotes = (newNotes: SettingsNote[]) => {
    setNotes(newNotes);
    localStorage.setItem('sakib_settings_notes', JSON.stringify(newNotes));
  };

  const addNote = () => {
    if (!newNoteContent.trim()) return;
    saveNotes([{ id: Date.now().toString(), content: newNoteContent.trim(), createdAt: new Date().toISOString() }, ...notes]);
    setNewNoteContent("");
  };

  const startEditingNote = (note: SettingsNote) => {
    setEditingNoteId(note.id);
    setEditingNoteContent(note.content);
  };

  const saveEditedNote = () => {
    if (!editingNoteId || !editingNoteContent.trim()) return;
    saveNotes(notes.map(n => n.id === editingNoteId ? { ...n, content: editingNoteContent.trim() } : n));
    setEditingNoteId(null);
    setEditingNoteContent("");
  };

  const cancelEditingNote = () => {
    setEditingNoteId(null);
    setEditingNoteContent("");
  };

  const deleteNote = (id: string) => {
    saveNotes(notes.filter(n => n.id !== id));
  };

  const tabs = [
    { id: 'profile', icon: User, label: 'Profile' },
    { id: 'projects', icon: Briefcase, label: 'Projects' },
    { id: 'tasks', icon: CheckSquare, label: 'Daily Tasks' },
    { id: 'notes', icon: StickyNote, label: 'Notes' },
    { id: 'appearance', icon: Palette, label: 'Appearance' },
    { id: 'data', icon: Shield, label: 'Data & Privacy' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-zinc-950 border border-zinc-800 rounded-2xl w-[90%] max-w-4xl h-[80vh] max-h-[800px] flex overflow-hidden relative shadow-2xl z-10"
          >
            {/* Sidebar */}
            <div className="w-64 bg-zinc-900/50 border-r border-zinc-800/80 p-4 flex flex-col">
              <div className="flex items-center gap-2 px-2 py-3 mb-4">
                <Settings className="w-5 h-5 text-zinc-400" />
                <h2 className="text-sm font-semibold text-zinc-200">Settings</h2>
              </div>
              <nav className="flex-1 space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as Tab)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === tab.id 
                          ? 'bg-zinc-800 text-zinc-100' 
                          : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto bg-zinc-950 p-8 custom-scrollbar">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-semibold text-zinc-100 tracking-tight">
                  {tabs.find(t => t.id === activeTab)?.label}
                </h3>
                <button 
                  onClick={onClose}
                  className="p-2 text-zinc-500 hover:text-white rounded-full hover:bg-zinc-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="max-w-2xl text-zinc-400 space-y-6">
                {activeTab === 'profile' && (
                  <div className="space-y-6">
                    <p className="text-sm">Manage your personal information and custom instructions for the AI.</p>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-1.5">Full Name</label>
                        <input defaultValue="Sakib Al Hasan" className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm focus:outline-none focus:border-zinc-500 text-zinc-200" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-1.5">Custom Instructions (About You)</label>
                        <textarea 
                          rows={6} 
                          defaultValue="Deep thinker, curious, 8th grade student. Motivated by growth. Likes detailed, practical, step-by-step answers."
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm focus:outline-none focus:border-zinc-500 text-zinc-200 resize-y" 
                        />
                      </div>
                      <button className="px-4 py-2 bg-zinc-100 text-black text-sm font-semibold rounded-lg hover:bg-white transition-colors">
                        Save Changes
                      </button>
                    </div>
                  </div>
                )}
                
                {activeTab === 'projects' && (
                  <div className="space-y-6">
                    <p className="text-sm">Manage active coding projects and track their progress.</p>
                    <div className="space-y-4">
                      {projects.map((project) => (
                        <div key={project.id} className="group bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors relative">
                          {editingProjectId === project.id ? (
                            <div className="space-y-3">
                              <input 
                                autoFocus
                                value={editingProjectName}
                                onChange={(e) => setEditingProjectName(e.target.value)}
                                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-brand"
                                placeholder="Project Name"
                              />
                              <input 
                                value={editingProjectDesc}
                                onChange={(e) => setEditingProjectDesc(e.target.value)}
                                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-brand"
                                placeholder="Project Description"
                              />
                              <div className="flex gap-2">
                                <button onClick={saveEditedProject} className="text-xs bg-zinc-100 text-black px-4 py-2 rounded font-medium hover:bg-white transition-colors">Save</button>
                                <button onClick={cancelEditingProject} className="text-xs text-zinc-500 hover:text-white px-4 py-2">Cancel</button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="opacity-0 group-hover:opacity-100 absolute top-4 right-4 flex items-center gap-1 transition-all">
                                <button 
                                  onClick={() => startEditingProject(project)}
                                  className="p-1.5 text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800 rounded"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => deleteProject(project.id)}
                                  className="p-1.5 text-zinc-600 hover:text-red-400 hover:bg-zinc-800 rounded"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                              <h4 className="text-zinc-200 font-medium mb-1 pr-16">{project.name}</h4>
                              <p className="text-xs text-zinc-500 mb-4">{project.description}</p>
                              <div className="flex gap-2">
                                <span className={`px-2 py-1 text-[10px] uppercase font-bold rounded ${project.status === 'Deployed' ? 'bg-green-500/10 text-green-400' : 'bg-brand/10 text-brand'}`}>{project.status}</span>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>

                    {isAddingProject ? (
                      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 space-y-3">
                        <input 
                          autoFocus
                          value={newProjectName}
                          onChange={(e) => setNewProjectName(e.target.value)}
                          placeholder="Project Name"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm focus:outline-none focus:border-zinc-500 text-zinc-200"
                        />
                        <input 
                          value={newProjectDesc}
                          onChange={(e) => setNewProjectDesc(e.target.value)}
                          placeholder="Project Description"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm focus:outline-none focus:border-zinc-500 text-zinc-200"
                        />
                        <div className="flex gap-2 pt-2">
                          <button 
                            onClick={addProject}
                            disabled={!newProjectName.trim()}
                            className="px-4 py-2 bg-zinc-100 text-black text-sm font-semibold rounded-lg hover:bg-white transition-colors disabled:opacity-50"
                          >
                            Add Project
                          </button>
                          <button 
                            onClick={() => { setIsAddingProject(false); setNewProjectName(""); setNewProjectDesc(""); }}
                            className="p-2 text-zinc-500 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button 
                         onClick={() => setIsAddingProject(true)}
                         className="flex justify-center items-center gap-2 w-full py-4 border border-zinc-800 border-dashed rounded-xl text-zinc-500 hover:text-zinc-300 hover:border-zinc-600 hover:bg-zinc-900/50 transition-all cursor-pointer"
                      >
                        <Briefcase className="w-4 h-4" />
                        <span className="text-sm font-medium">Add New Project</span>
                      </button>
                    )}
                  </div>
                )}

                {activeTab === 'tasks' && (
                  <div className="space-y-6">
                    <p className="text-sm">Manage your daily habits and tasks for consistent growth.</p>
                    <div className="space-y-3">
                      {tasks.map((task) => (
                        <div key={task.id} className="group flex items-center gap-3 p-3 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-colors">
                          {editingTaskId === task.id ? (
                            <div className="flex-1 flex gap-3 items-center">
                               <input 
                                 type="checkbox" 
                                 checked={editingTaskDone} 
                                 onChange={(e) => setEditingTaskDone(e.target.checked)}
                                 className="w-4 h-4 rounded bg-zinc-800 border-zinc-700 text-brand cursor-pointer shrink-0" 
                               />
                               <input 
                                 autoFocus
                                 value={editingTaskTitle}
                                 onChange={(e) => setEditingTaskTitle(e.target.value)}
                                 onKeyDown={(e) => e.key === 'Enter' && saveEditedTask()}
                                 className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-zinc-200 focus:outline-none focus:border-brand"
                               />
                               <button onClick={saveEditedTask} className="text-xs bg-zinc-100 text-black px-2 py-1 rounded font-medium">Save</button>
                               <button onClick={cancelEditingTask} className="text-xs text-zinc-500 hover:text-white px-2 py-1">Cancel</button>
                            </div>
                          ) : (
                            <>
                              <input 
                                type="checkbox" 
                                checked={task.done} 
                                onChange={() => toggleTask(task.id)}
                                className="w-4 h-4 rounded bg-zinc-800 border-zinc-700 text-brand cursor-pointer shrink-0" 
                              />
                              <span className={`text-sm flex-1 ${task.done ? "text-zinc-600 line-through" : "text-zinc-300"}`}>{task.title}</span>
                              <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-all">
                                <button 
                                  onClick={() => startEditingTask(task)}
                                  className="p-1.5 text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800 rounded"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => deleteTask(task.id)}
                                  className="p-1.5 text-zinc-600 hover:text-red-400 hover:bg-zinc-800 rounded"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    {isAddingTask ? (
                      <div className="flex gap-2 items-center">
                        <input 
                          autoFocus
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && addTask()}
                          placeholder="What needs to be done?"
                          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm focus:outline-none focus:border-zinc-500 text-zinc-200"
                        />
                        <button 
                          onClick={addTask}
                          disabled={!newTaskTitle.trim()}
                          className="px-4 py-3 bg-zinc-100 text-black text-sm font-semibold rounded-lg hover:bg-white transition-colors disabled:opacity-50"
                        >
                          Save
                        </button>
                        <button 
                          onClick={() => { setIsAddingTask(false); setNewTaskTitle(""); }}
                          className="p-3 text-zinc-500 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => setIsAddingTask(true)}
                        className="flex justify-center items-center gap-2 w-full py-4 border border-zinc-800 border-dashed rounded-xl text-zinc-500 hover:text-zinc-300 hover:border-zinc-600 hover:bg-zinc-900/50 transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span className="text-sm font-medium">Add New Task</span>
                      </button>
                    )}
                  </div>
                )}

                {activeTab === 'notes' && (
                  <div className="space-y-6">
                    <p className="text-sm">Manage your quick notes directly within the settings.</p>
                    <div className="space-y-4">
                      <div className="relative p-4 bg-zinc-900 border border-zinc-800 rounded-lg">
                        <textarea 
                          rows={4} 
                          value={newNoteContent}
                          onChange={(e) => setNewNoteContent(e.target.value)}
                          placeholder="Type a new note here..."
                          className="w-full bg-transparent text-sm text-zinc-200 focus:outline-none resize-none placeholder:text-zinc-600"
                        />
                        <div className="absolute bottom-4 right-4">
                           <button 
                             onClick={addNote}
                             disabled={!newNoteContent.trim()}
                             className="px-4 py-2 bg-zinc-100 text-black font-semibold rounded-lg text-xs hover:bg-white transition-colors disabled:opacity-50"
                           >
                             Save Note
                           </button>
                        </div>
                      </div>
                      <div className="space-y-3">
                        {notes.map(note => (
                          <div key={note.id} className="group relative p-4 border border-zinc-800 rounded-lg bg-zinc-900/40 text-sm text-zinc-400 hover:border-zinc-700 transition-colors">
                            {editingNoteId === note.id ? (
                              <div className="space-y-3">
                                <textarea 
                                  autoFocus
                                  rows={4}
                                  value={editingNoteContent}
                                  onChange={(e) => setEditingNoteContent(e.target.value)}
                                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-brand resize-none"
                                />
                                <div className="flex gap-2">
                                  <button onClick={saveEditedNote} className="text-xs bg-zinc-100 text-black px-4 py-2 rounded font-medium hover:bg-white transition-colors">Save</button>
                                  <button onClick={cancelEditingNote} className="text-xs text-zinc-500 hover:text-white px-4 py-2">Cancel</button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <p className="whitespace-pre-wrap text-zinc-300 pr-16">{note.content}</p>
                                <span className="text-[10px] text-zinc-600 mt-3 block uppercase tracking-wider">
                                  {new Date(note.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                                </span>
                                <div className="opacity-0 group-hover:opacity-100 absolute top-4 right-4 flex items-center gap-1 transition-all">
                                  <button 
                                    onClick={() => startEditingNote(note)}
                                    className="p-1.5 text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800 rounded"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button 
                                    onClick={() => deleteNote(note.id)}
                                    className="p-1.5 text-zinc-600 hover:text-red-400 hover:bg-zinc-800 rounded"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'appearance' && (
                  <div className="space-y-6">
                     <p className="text-sm">Customize the look and feel of the platform.</p>
                     <div>
                        <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-3">Theme</label>
                        <div className="flex gap-4">
                           <button 
                             onClick={() => changeTheme('dark')}
                             className={`p-4 border-2 rounded-xl w-32 flex flex-col items-center gap-2 transition-all ${theme === 'dark' ? 'border-zinc-600 bg-black' : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'}`}
                           >
                             <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800" />
                             <span className="text-xs font-medium text-white">Dark</span>
                           </button>
                           <button 
                             onClick={() => changeTheme('light')}
                             className={`p-4 border-2 rounded-xl w-32 flex flex-col items-center gap-2 transition-all ${theme === 'light' ? 'border-zinc-400 bg-zinc-800' : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'}`}
                           >
                             <div className="w-8 h-8 rounded-full bg-zinc-200" />
                             <span className="text-xs font-medium text-zinc-300">Light</span>
                           </button>
                        </div>
                     </div>
                  </div>
                )}

                {activeTab === 'data' && (
                  <div className="space-y-6">
                     <p className="text-sm">Manage your data, export conversations, or delete your account.</p>
                     <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-zinc-900 border border-zinc-800 rounded-lg">
                          <div>
                            <h4 className="text-sm font-medium text-zinc-200">Export chat history</h4>
                            <p className="text-xs text-zinc-500">Download a JSON file of all your chats.</p>
                          </div>
                          <button className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-300 rounded transition-colors">Export</button>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-red-500/5 border border-red-500/20 rounded-lg">
                          <div>
                            <h4 className="text-sm font-medium text-red-400">Clear all chats</h4>
                            <p className="text-xs text-red-500/70">This action cannot be undone.</p>
                          </div>
                          <button className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-xs font-medium text-red-400 rounded transition-colors">Clear</button>
                        </div>
                     </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
