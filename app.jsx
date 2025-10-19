// Código principal de la aplicación React para Emojis

const { useState, useEffect, useMemo, useCallback } = React;
// Las utilidades de Firebase se exponen en window por firebase-init.js
const { initializeApp, getAuth, signInAnonymously, signInWithCustomToken, getFirestore, doc, onSnapshot, setDoc } = window;

// Define las URLs de la API de Emojis
const API_URL_ALL = 'https://emojihub.yurace.pro/api/all';
const API_URL_RANDOM = 'https://emojihub.yurace.pro/api/random';

// --- Iconos (SVG inline) ---
const ListIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>;
const HeartIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 1.03-4.5 2-1.5-1.03-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>;
const InfoIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>;
const BookOpenIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>;
const RefreshCwIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>;

// --- Componentes ---

// Componente para renderizar un solo emoji de forma segura
const Emoji = ({ htmlCode }) => <span dangerouslySetInnerHTML={{ __html: htmlCode }} />;

const EmojiCard = ({ emoji, selectEmoji, toggleFavorite, isFavorite }) => (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 p-4 flex flex-col items-center justify-center text-center cursor-pointer aspect-square" onClick={() => selectEmoji(emoji.name)}>
        <div className="text-5xl mb-3 transition-transform duration-200 group-hover:scale-125">
             <Emoji htmlCode={emoji.htmlCode[0]} />
        </div>
        <p className="text-xs text-gray-700 capitalize break-words">{emoji.name}</p>
        <button
            onClick={(e) => { e.stopPropagation(); toggleFavorite(emoji); }}
            className="absolute top-2 right-2 p-2 rounded-full text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Añadir a Favoritos"
        >
            <HeartIcon className={`w-5 h-5 ${isFavorite(emoji.name) ? 'fill-red-500' : 'fill-none'}`} />
        </button>
    </div>
);

const EmojiDetailView = ({ emoji, goToListView, toggleFavorite, isFavorite }) => {
    if (!emoji) return null;
    return (
         <div className="p-4 md:p-8 max-w-2xl mx-auto">
             <button onClick={goToListView} className="mb-6 flex items-center text-indigo-600 hover:text-indigo-800 transition">
                <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                Volver a la Lista
            </button>
            <div className="bg-white rounded-xl shadow-2xl p-8 text-center">
                 <div className="text-9xl mb-6"><Emoji htmlCode={emoji.htmlCode[0]} /></div>
                 <h1 className="text-3xl font-bold text-gray-900 mb-2 capitalize">{emoji.name}</h1>
                 <p className="text-gray-600">Categoría: <span className="font-semibold">{emoji.category}</span></p>
                 <p className="text-gray-500 text-sm">Grupo: {emoji.group}</p>
                 <div className="mt-8">
                      <button onClick={() => toggleFavorite(emoji)} className={`w-full sm:w-auto flex items-center justify-center px-6 py-3 font-bold rounded-lg shadow-lg transition transform hover:scale-105 ${isFavorite(emoji.name) ? 'bg-red-500 text-white' : 'bg-gray-200'}`}>
                        <HeartIcon className={`w-5 h-5 mr-2 ${isFavorite(emoji.name) ? 'fill-white' : ''}`} />
                        {isFavorite(emoji.name) ? 'Quitar de Favoritos' : 'Añadir a Favoritos'}
                    </button>
                 </div>
            </div>
         </div>
    );
};

const EmojiListView = ({ emojis, isLoading, searchTerm, setSearchTerm, selectEmoji, toggleFavorite, isFavorite }) => {
    const filteredEmojis = useMemo(() => {
        if (!searchTerm) return emojis;
        return emojis.filter(emoji =>
            emoji.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emoji.category.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [emojis, searchTerm]);

    return (
        <div className="p-4 md:p-8">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Explorador de Emojis</h1>
            <input
                type="text"
                placeholder="Buscar por nombre o categoría..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 mb-8"
            />
            {isLoading ? (
                <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>
            ) : (
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-4">
                    {filteredEmojis.map(emoji => (
                        <div key={emoji.name} className="relative group">
                             <EmojiCard emoji={emoji} selectEmoji={selectEmoji} toggleFavorite={toggleFavorite} isFavorite={isFavorite} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const RandomEmojiView = () => {
    const [emoji, setEmoji] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchEmoji = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(API_URL_RANDOM);
            const data = await response.json();
            setEmoji(data);
        } catch (error) { console.error("Error fetching random emoji:", error); }
        finally { setIsLoading(false); }
    };

    useEffect(() => { fetchEmoji() }, []);

    return (
        <div className="p-4 md:p-8 max-w-2xl mx-auto text-center">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Emoji Aleatorio</h1>
            <div className="bg-white rounded-xl shadow-2xl p-10 min-h-[250px] flex flex-col justify-center items-center">
                {isLoading ? <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div> : emoji && (
                    <>
                        <div className="text-9xl mb-4"><Emoji htmlCode={emoji.htmlCode[0]} /></div>
                        <p className="text-xl text-gray-800 capitalize">{emoji.name}</p>
                    </>
                )}
            </div>
            <button onClick={fetchEmoji} disabled={isLoading} className="mt-8 w-full sm:w-auto flex items-center justify-center px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-lg hover:bg-indigo-700 transition transform hover:scale-105 disabled:bg-gray-400">
                <RefreshCwIcon className="w-5 h-5 mr-2" />
                Obtener Otro Emoji
            </button>
        </div>
    );
};

const FavoritesView = ({ favorites, toggleFavorite, selectEmoji }) => (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Mis Emojis Favoritos</h1>
        {favorites.length === 0 ? (
            <div className="text-center p-12 bg-indigo-50 rounded-lg border-2 border-dashed border-indigo-200">
                <HeartIcon className="w-12 h-12 mx-auto text-indigo-500 mb-4 fill-indigo-200"/>
                <p className="text-xl text-indigo-700">Aún no tienes emojis favoritos.</p>
            </div>
        ) : (
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-4">
                {favorites.map(emoji => (
                     <div key={emoji.name} className="relative group">
                         <EmojiCard emoji={emoji} selectEmoji={selectEmoji} toggleFavorite={toggleFavorite} isFavorite={() => true} />
                    </div>
                ))}
            </div>
        )}
    </div>
);

const InfoPageView = () => (
    <div className="p-4 md:p-8 max-w-3xl mx-auto">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">Sobre la Aplicación</h1>
        <div className="space-y-6 text-gray-700">
            <p>Esta aplicación consume datos de la <strong>EmojiHub API</strong>, que proporciona información sobre emojis.</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
                <li><a href="https://github.com/Yurace/emojihub" target="_blank" className="text-indigo-600 hover:underline">EmojiHub API en GitHub</a></li>
                <li>Construida con React y Tailwind CSS.</li>
                <li>Funcionalidades: Lista completa, Buscador, Detalle, Favoritos, Generador Aleatorio y Notas Compartidas.</li>
            </ul>
        </div>
    </div>
);

const SharedNotesView = ({ db, userId }) => {
    const [note, setNote] = useState('');
    const [sharedData, setSharedData] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
    const collectionPath = `/artifacts/${appId}/public/data/global_notes`;
    const docPath = 'latest_note';

    useEffect(() => {
        if (!db) return;
        const docRef = window.doc(db, collectionPath, docPath);
        const unsubscribe = window.onSnapshot(docRef, (docSnapshot) => {
            if (docSnapshot.exists()) setSharedData(docSnapshot.data());
            else setSharedData({ content: 'Sé el primero en dejar una nota.', userName: 'Sistema' });
        });
        return () => unsubscribe();
    }, [db, collectionPath]);

    const saveNote = async () => {
        if (!db || !userId || !note.trim()) return;
        setIsSaving(true);
        const noteToSave = { content: note, userId, timestamp: Date.now(), userName: `User-${userId.substring(0,4)}` };
        const docRef = window.doc(db, collectionPath, docPath);
        try { await window.setDoc(docRef, noteToSave); setNote(''); }
        catch (e) { console.error("Error al guardar la nota:", e); }
        finally { setIsSaving(false); }
    };

    return (
        <div className="p-4 md:p-8 max-w-3xl mx-auto">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">Notas Globales</h1>
            <p className="mb-6 text-gray-600">ID de Usuario: <span className="font-semibold font-mono">{userId}</span></p>
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                {sharedData ? (
                    <div className="p-4 bg-indigo-50 border-l-4 border-indigo-500 rounded">
                        <p className="text-gray-900 italic">"{sharedData.content}"</p>
                        <p className="text-sm text-gray-500 mt-2">Por: <span className="font-mono">{sharedData.userName}</span></p>
                    </div>
                ) : <div className="p-4 text-center text-gray-500">Cargando...</div>}
            </div>
            <div className="bg-gray-50 p-6 rounded-xl border">
                <textarea value={note} onChange={(e)=>setNote(e.target.value)} placeholder="Escribe un mensaje..." rows="4" className="w-full p-3 border rounded"></textarea>
                <button onClick={saveNote} disabled={isSaving || !note.trim()} className={`mt-4 w-full py-2 rounded font-bold transition ${isSaving || !note.trim() ? 'bg-gray-400' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
                    {isSaving ? 'Guardando...' : 'Guardar Nota'}
                </button>
            </div>
        </div>
    );
};

// App principal
const App = () => {
    const [emojis, setEmojis] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [favorites, setFavorites] = useState([]);
    const [currentView, setCurrentView] = useState('list');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedEmojiName, setSelectedEmojiName] = useState(null);

    const [db, setDb] = useState(null);
    const [userId, setUserId] = useState(null);

    // Inicialización de Firebase
    useEffect(() => {
        const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : null;
        if (!firebaseConfig) { setUserId(crypto.randomUUID()); return; }
        try {
            const app = initializeApp(firebaseConfig);
            const firestore = getFirestore(app);
            const appAuth = getAuth(app);
            setDb(firestore);
            const authenticate = async () => {
                const token = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;
                try {
                    if (token) await signInWithCustomToken(appAuth, token); else await signInAnonymously(appAuth);
                    setUserId(appAuth.currentUser.uid);
                } catch { setUserId(crypto.randomUUID()); }
            };
            authenticate();
        } catch { setUserId(crypto.randomUUID()); }
    }, []);

    // Carga inicial de emojis y favoritos
    useEffect(() => {
        const loadAllEmojis = async () => {
            setIsLoading(true);
            try {
                const response = await fetch(API_URL_ALL);
                const data = await response.json();
                setEmojis(data);
            } catch (error) { console.error("Fallo al obtener emojis:", error); }
            finally { setIsLoading(false); }
        };
        loadAllEmojis();
        setFavorites(JSON.parse(localStorage.getItem('emojiFavorites') || '[]'));
    }, []);

    const isFavorite = (name) => favorites.some(fav => fav.name === name);

    const toggleFavorite = useCallback((emoji) => {
        setFavorites(prev => {
            const isFav = prev.some(fav => fav.name === emoji.name);
            const newFavorites = isFav ? prev.filter(fav => fav.name !== emoji.name) : [...prev, emoji];
            localStorage.setItem('emojiFavorites', JSON.stringify(newFavorites));
            return newFavorites;
        });
    }, []);

    const selectEmoji = (name) => { setSelectedEmojiName(name); setCurrentView('detail'); };
    const goToListView = () => { setSelectedEmojiName(null); setCurrentView('list'); };

    const Navigation = () => {
        const tabs = [
            { id: 'list', name: 'Lista', icon: ListIcon },
            { id: 'random', name: 'Aleatorio', icon: RefreshCwIcon },
            { id: 'favorites', name: 'Favoritos', icon: HeartIcon },
            { id: 'shared', name: 'Notas', icon: BookOpenIcon },
            { id: 'info', name: 'Info', icon: InfoIcon },
        ];
        return (
            <nav className="fixed bottom-0 left-0 right-0 bg-white shadow-2xl z-50 md:static md:shadow-none md:border-b">
                <div className="flex justify-around md:justify-center p-2 md:space-x-8">
                    {tabs.map(tab => (
                        <button key={tab.id} onClick={() => { setSelectedEmojiName(null); setCurrentView(tab.id); }} className={`flex flex-col items-center justify-center p-2 rounded-xl transition text-sm font-medium w-full md:w-auto ${currentView === tab.id ? 'bg-gray-100 text-indigo-600' : 'text-gray-500 hover:bg-gray-50'}`}>
                            <tab.icon className={`w-6 h-6 mb-1 ${currentView === 'favorites' && tab.id === 'favorites' ? 'fill-red-500 text-red-500' : ''}`} />
                            <span className="hidden md:block">{tab.name}</span>
                        </button>
                    ))}
                </div>
            </nav>
        );
    };

    const renderView = () => {
        if (currentView === 'detail') {
            const selected = emojis.find(e => e.name === selectedEmojiName) || favorites.find(e => e.name === selectedEmojiName);
            return <EmojiDetailView emoji={selected} goToListView={goToListView} toggleFavorite={toggleFavorite} isFavorite={isFavorite} />;
        }
        switch (currentView) {
            case 'random': return <RandomEmojiView />;
            case 'favorites': return <FavoritesView favorites={favorites} toggleFavorite={toggleFavorite} selectEmoji={selectEmoji} />;
            case 'info': return <InfoPageView />;
            case 'shared': return <SharedNotesView db={db} userId={userId || 'Cargando...'} />;
            case 'list':
            default: return <EmojiListView emojis={emojis} isLoading={isLoading} searchTerm={searchTerm} setSearchTerm={setSearchTerm} selectEmoji={selectEmoji} toggleFavorite={toggleFavorite} isFavorite={isFavorite} />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 font-sans pb-20 md:pb-0">
            <header className="bg-indigo-700 text-white shadow-lg p-4 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto"><h1 className="text-2xl font-black tracking-wider">EMOJI<span className="text-yellow-400">HUB</span></h1></div>
            </header>
            <Navigation />
            <main className="max-w-7xl mx-auto pt-4 md:pt-8 pb-4">{renderView()}</main>
        </div>
    );
};

ReactDOM.createRoot(document.getElementById('root')).render(<App />);

