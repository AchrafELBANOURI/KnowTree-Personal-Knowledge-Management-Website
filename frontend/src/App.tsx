import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, LazyMotion, domAnimation, m } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAppDispatch, useAppSelector } from './app/hooks'
import { setTheme, toggleLeftSidebar, toggleRightSidebar } from './features/preferences/preferencesSlice'
import { clearIdentity, setIdentity, type Credentials } from './features/auth/authSlice'
import { api, useGetHealthQuery, useLoginMutation, useGetKnowledgeTreeQuery, useGetKnowledgeNodesQuery, useCreateKnowledgeNodeMutation, useRenameKnowledgeNodeMutation, useMoveKnowledgeNodeMutation, useReorderKnowledgeNodesMutation, useDuplicateKnowledgeNodeMutation, useArchiveKnowledgeNodeMutation, useDeleteKnowledgeNodeMutation, type KnowledgeTreeNode, type NodeKind } from './services/api'
import {
  ArrowDownToLine, ArrowLeft, ArrowRight, Atom, Bold, BookOpen, Check, CheckSquare, ChevronDown,
  ChevronRight, CircleHelp, Clipboard, Code2, Columns2, FileCode2, FileImage,
  FileText, Folder, FolderOpen, Highlighter, Italic, Keyboard,
  Leaf, Link2, List, ListOrdered, Menu, MessageSquareQuote, MoreHorizontal, Moon, PanelRight,
  Plus, Quote, Redo2, Search, Settings2, Share2, Sparkles, Strikethrough, Sun, Table2, Underline,
  Undo2, X,
} from 'lucide-react'

function App() {
  const dispatch = useAppDispatch()
  const { theme, leftSidebarOpen: leftOpen, rightSidebarOpen: rightOpen } = useAppSelector((state) => state.preferences)
  const currentUser = useAppSelector((state) => state.auth.currentUser)
  const handleAccountAction = () => { if (currentUser) { dispatch(clearIdentity()); dispatch(api.util.resetApiState()) } else setLoginOpen(true) }
  const [mobileNav, setMobileNav] = useState(false)
  const [mobileInspector, setMobileInspector] = useState(false)
  const [mode, setMode] = useState<'Editing' | 'Reading'>('Editing')
  const [activeNav, setActiveNav] = useState('Overview')
  const [searchOpen, setSearchOpen] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [activeFormat, setActiveFormat] = useState('Bold')
  const [tocActive, setTocActive] = useState('What is React?')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('knowtree-preferences', JSON.stringify({ theme, leftSidebarOpen: leftOpen, rightSidebarOpen: rightOpen })) } catch { /* Preferences remain available in Redux for this session. */ }
  }, [theme, leftOpen, rightOpen])
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setSearchOpen(true) }
      if (event.key === 'Escape') { setSearchOpen(false); setMobileNav(false); setMobileInspector(false); setLoginOpen(false) }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const copyExample = async () => {
    await navigator.clipboard?.writeText('export function Welcome({ name }) {\n  return <h1 className="greeting">Hello, {name}!</h1>;\n}')
    setCopied(true); window.setTimeout(() => setCopied(false), 1400)
  }

  return <div className="app-shell">
    {(mobileNav || mobileInspector || searchOpen || loginOpen) && <button className="scrim" aria-label="Close overlay" onClick={() => { setMobileNav(false); setMobileInspector(false); setSearchOpen(false); setLoginOpen(false) }} />}
    {leftOpen && <Sidebar mobile={mobileNav} onClose={() => setMobileNav(false)} activeNav={activeNav} setActiveNav={setActiveNav} onSearch={() => setSearchOpen(true)} onCollapse={() => dispatch(toggleLeftSidebar())} onLogin={handleAccountAction} accountName={currentUser?.username} />}
    <main className="main-column">
      <header className="topbar">
        <div className="top-left">
          {!leftOpen && <button className="icon-button desktop-only" aria-label="Expand knowledge navigation" onClick={() => dispatch(toggleLeftSidebar())}><ArrowRight size={18}/></button>}
          <button className="icon-button mobile-menu" aria-label="Open knowledge navigation" onClick={() => setMobileNav(true)}><Menu size={19}/></button>
          <nav className="breadcrumbs" aria-label="Breadcrumb"><button>Software Engineering</button><ChevronRight/><button>Frontend</button><ChevronRight/><span>React Fundamentals</span></nav>
        </div>
        <div className="top-actions"><ApiStatus/><button className="icon-button theme-toggle" aria-label="Toggle light or dark theme" onClick={() => dispatch(setTheme(theme === 'light' ? 'dark' : 'light'))}>{theme === 'light' ? <Moon size={17}/> : <Sun size={17}/>}</button><button className="share-button"><Share2 size={15}/> <span>Share</span></button><button className="icon-button mobile-inspector-toggle" aria-label="Open document intelligence" onClick={() => setMobileInspector(true)}><PanelRight size={18}/></button><button className="icon-button desktop-only" aria-label="Document actions"><MoreHorizontal size={18}/></button>{!rightOpen && <button className="icon-button desktop-only" aria-label="Expand document intelligence sidebar" onClick={() => dispatch(toggleRightSidebar())}><PanelRight size={18}/></button>}</div>
      </header>
      <div className="editor-workspace">
        <div className="editor-main">
          <div className="editor-toolbar" aria-label="Document toolbar">
            <div className="toolbar-leading"><button className="icon-button history-button" aria-label="Undo"><Undo2 size={16}/></button><button className="icon-button history-button" aria-label="Redo"><Redo2 size={16}/></button><span className="toolbar-rule"/><button className="block-style">Paragraph <ChevronDown size={14}/></button></div>
            <div className={`toolbar-tools ${mode === 'Reading' ? 'toolbar-disabled' : ''}`}>
              <ToolButton icon={<Bold/>} label="Bold" active={activeFormat === 'Bold'} onClick={() => setActiveFormat('Bold')}/><ToolButton icon={<Italic/>} label="Italic" active={activeFormat === 'Italic'} onClick={() => setActiveFormat('Italic')}/><ToolButton icon={<Underline/>} label="Underline" onClick={() => setActiveFormat('Underline')}/><ToolButton icon={<Strikethrough/>} label="Strikethrough" onClick={() => setActiveFormat('Strikethrough')}/><ToolButton icon={<Code2/>} label="Inline code" onClick={() => setActiveFormat('Inline code')}/><span className="toolbar-rule"/><ToolButton icon={<span className="color-glyph">A</span>} label="Text color" dropdown/><ToolButton icon={<Highlighter/>} label="Highlight color" dropdown/><span className="toolbar-rule"/><ToolButton icon={<List/>} label="Bulleted list"/><ToolButton icon={<ListOrdered/>} label="Numbered list"/><ToolButton icon={<CheckSquare/>} label="Checklist"/><ToolButton icon={<Quote/>} label="Blockquote"/><ToolButton icon={<MessageSquareQuote/>} label="Callout"/><ToolButton icon={<FileCode2/>} label="Code block"/><ToolButton icon={<Atom/>} label="Math"/><ToolButton icon={<Table2/>} label="Table"/><ToolButton icon={<FileImage/>} label="Image"/><ToolButton icon={<Link2/>} label="Link"/><ToolButton icon={<Columns2/>} label="Layout"/>
            </div>
            <div className="toolbar-mode"><button className={`mode-tab ${mode === 'Editing' ? 'selected' : ''}`} onClick={() => setMode('Editing')}>Editing</button><button className={`mode-tab ${mode === 'Reading' ? 'selected' : ''}`} onClick={() => setMode('Reading')}>Reading</button></div>
          </div>
          <div className="document-scroll"><article className={`document ${mode === 'Reading' ? 'reading-mode' : ''}`}>
            <div className="document-header">
              <div className="document-kind"><span className="kind-icon"><FileText size={15}/></span><span>NOTE</span><b>·</b><span>Edited just now</span><span className="document-header-actions"><button aria-label="Document actions"><MoreHorizontal size={17}/></button></span></div>
              <h1>React Fundamentals</h1><p className="document-subtitle">The building blocks of modern user interfaces</p>
              <div className="document-tags"><span className="status-tag"><i/>In progress</span><span className="plain-tag">Frontend</span><span className="plain-tag">React</span><button className="add-tag" aria-label="Add tag"><Plus size={14}/> Add tag</button></div>
            </div>
            <section className="doc-content">
              <h2 id="what-is-react">What is React?</h2>
              <p>React is a JavaScript library for building user interfaces. It lets you create reusable pieces called <strong>components</strong> and combine them via <ConceptLink>Component Composition</ConceptLink> to build complex, interactive applications. See the <a href="#react-docs">official React docs <ArrowRight size={12}/></a> for the full API reference.</p>
              <blockquote><span className="quote-rail"/><p>Think of components like LEGO bricks. Each one has a specific job, and together they form something much bigger.</p></blockquote>
              <h2 id="core-concepts">Core concepts</h2>
              <h3 id="components">Components</h3>
              <p>Components are the heart of every React application. They're <strong>independent, reusable pieces of UI</strong> that accept inputs — called <code>props</code> — and return React elements describing what should appear on screen.</p>
              <div className="floating-format"><button aria-label="Bold"><Bold size={14}/></button><button aria-label="Italic"><Italic size={14}/></button><button aria-label="Inline code"><Code2 size={14}/></button><button aria-label="Highlight"><Highlighter size={14}/></button><span/><button aria-label="Link"><Link2 size={14}/></button><button className="make-card"><CircleHelp size={13}/> Make card</button></div>
              <div className="code-block"><div className="code-toolbar"><span><span className="file-symbol"><Code2 size={13}/></span>Welcome.jsx <span className="code-language">JSX</span></span><button onClick={copyExample}>{copied ? <Check size={13}/> : <Clipboard size={13}/>} {copied ? 'Copied' : 'Copy'}</button></div><pre><code><span className="line-number">1</span> <span className="syntax-blue">export function</span> <span className="syntax-yellow">Welcome</span>({'{'} name {'}'}) {'{'}<br/><span className="line-number">2</span>   <span className="syntax-blue">return</span> (<br/><span className="line-number">3</span>     <span className="syntax-pink">&lt;h1</span> <span className="syntax-green">className</span>=<span className="syntax-orange">"greeting"</span><span className="syntax-pink">&gt;</span><br/><span className="line-number">4</span>       Hello, {'{'}name{'}'}!<br/><span className="line-number">5</span>     <span className="syntax-pink">&lt;/h1&gt;</span><br/><span className="line-number">6</span>   );<br/><span className="line-number">7</span> {'}'}</code></pre></div>
              <figure className="diagram-block"><div className="diagram-canvas"><div className="diagram-node parent-node">Parent Component</div><div className="diagram-lines"><span/><span/></div><div className="diagram-children"><div className="diagram-node">Child A <small>props ↓</small></div><div className="diagram-node">Child B <small>props ↓</small></div></div></div><figcaption>Figure 1 — Unidirectional data flow down the React component tree</figcaption></figure>
              <h3 id="props-state">Props and state</h3>
              <p><strong>Props</strong> pass data from a parent component to a child. <strong>State</strong> is data a component remembers and can update over time — like whether a menu is open or what a user typed into a form.</p>
              <div className="comparison-table"><table><thead><tr><th>Mechanism</th><th>Mutability</th><th>Triggers re-render</th></tr></thead><tbody><tr><td><span className="table-key">Props</span></td><td>Immutable (read-only)</td><td>When parent updates</td></tr><tr><td><span className="table-key state-key">State</span></td><td>Mutable via setter</td><td>On every state change</td></tr></tbody></table></div>
              <div className="equation-block"><span className="equation-label">COMPLEXITY</span><span className="equation">T <sub>reconcile</sub> (n) = O(n)</span><span className="equation-note">heuristic tree diffing across keyed siblings</span></div>
              <div className="callout remember-callout"><span className="callout-symbol"><Sparkles size={16}/></span><p><strong>Remember</strong><br/>When state changes, React re-renders the component and updates the DOM to match.</p></div>
              <h2 id="quick-recap">Quick recap</h2><ul className="recap-list"><li><Check size={14}/>Build your UI from small, reusable components</li><li><Check size={14}/>Use props to pass data down the component tree</li><li><Check size={14}/>Use state for data that changes over time</li></ul>
              <div className="document-bottom"><span>Last reviewed Dec 12, 2026</span><button><CircleHelp size={15}/> Review questions <span>4</span></button></div>
            </section>
          </article></div>
        </div>
        {rightOpen && <Inspector tocActive={tocActive} setTocActive={setTocActive} onClose={() => dispatch(toggleRightSidebar())} />}
      </div>
    </main>
    <LazyMotion features={domAnimation}><AnimatePresence>
      {mobileNav && <m.div className="mobile-drawer" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ duration: 0.2, ease: 'easeOut' }}><Sidebar mobile activeNav={activeNav} setActiveNav={setActiveNav} onClose={() => setMobileNav(false)} onSearch={() => {setMobileNav(false);setSearchOpen(true)}} onCollapse={() => setMobileNav(false)} onLogin={() => {setMobileNav(false);handleAccountAction()}} accountName={currentUser?.username}/></m.div>}
      {mobileInspector && <m.div className="mobile-drawer mobile-drawer-right" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.2, ease: 'easeOut' }}><Inspector tocActive={tocActive} setTocActive={setTocActive} onClose={() => setMobileInspector(false)} /></m.div>}
    </AnimatePresence></LazyMotion>
    {searchOpen && <div className="search-dialog"><div className="search-dialog-top"><Search size={18}/><input autoFocus placeholder="Search your knowledge..."/><kbd>ESC</kbd></div><p>QUICK ACCESS</p><button><BookOpen size={15}/> React Fundamentals <span>Note</span></button><button><Folder size={15}/> Frontend <span>Folder</span></button><button><Keyboard size={15}/> Search shortcuts <span>⌘ K</span></button></div>}
    {loginOpen && <SignInDialog onClose={() => setLoginOpen(false)} />}
  </div>
}

function Sidebar({ mobile, activeNav, setActiveNav, onClose, onSearch, onCollapse, onLogin, accountName }: {mobile?:boolean;activeNav:string;setActiveNav:(value:string)=>void;onClose:()=>void;onSearch:()=>void;onCollapse:()=>void;onLogin:()=>void;accountName?:string}) {
  const { data: tree = [], isLoading, isError } = useGetKnowledgeTreeQuery()
  return <aside className={`left-panel ${mobile ? 'mobile-open' : ''}`} aria-label="Knowledge navigation">
    <div className="brand-row"><div className="brand-mark"><Leaf size={17}/></div><span>knowtree</span>{mobile ? <button className="icon-button sidebar-collapse" aria-label="Close navigation" onClick={onClose}><X size={17}/></button> : <button className="icon-button sidebar-collapse" aria-label="Collapse navigation sidebar" onClick={onCollapse}><ArrowLeft size={17}/></button>}</div>
    <button className="workspace-select"><span className="workspace-avatar">A</span><span className="workspace-label"><b>Ashraf's workspace</b><small>Personal</small></span><ChevronDown size={15}/></button>
    <button className="search-trigger" onClick={onSearch}><Search size={16}/><span>Search anything...</span><kbd>⌘K</kbd></button>
    <nav className="sidebar-nav"><div className="nav-group"><p className="section-label">WORKSPACE</p><NavItem icon={<span className="material-symbol">▦</span>} label="Overview" active={activeNav==='Overview'} onClick={() => setActiveNav('Overview')}/><NavItem icon={<BookOpen size={16}/>} label="All knowledge" active={activeNav==='All knowledge'} onClick={() => setActiveNav('All knowledge')}/></div>
      <div className="spaces-section"><div className="section-heading"><p className="section-label">KNOWLEDGE SPACES</p><button className="tiny-button" aria-label="Create knowledge space"><Plus size={15}/></button></div>
        {isLoading && <p className="tree-message">Loading your knowledge…</p>}{isError && <p className="tree-message">Sign in to load your knowledge.</p>}
        {tree.map(node => <TreeBranch key={node.id} node={node} depth={0} onSelect={setActiveNav}/>)}
        <CreateNodeButton kind="SPACE" parentId={null} label="Create a space" />
      </div>
      <div className="learning-section"><p className="section-label">LEARNING</p><NavItem icon={<span className="material-symbol">school</span>} label="Revision center" badge="12" active={activeNav==='Revision center'} onClick={() => setActiveNav('Revision center')}/><NavItem icon={<span className="material-symbol">style</span>} label="Flashcards" active={activeNav==='Flashcards'} onClick={() => setActiveNav('Flashcards')}/></div>
    </nav>
    <div className="sidebar-footer"><button className="profile-button" onClick={onLogin} aria-label={accountName ? `Sign out ${accountName}` : "Sign in to the local account"}><span className="profile-avatar">A</span><span><b>{accountName ?? 'Ashraf'}</b><small>{accountName ? 'Signed in' : 'Local account'}</small></span><Settings2 size={16}/></button></div>
  </aside>
}

function CreateNodeButton({kind,parentId,label}:{kind:NodeKind;parentId:string|null;label:string}) {
  const [create] = useCreateKnowledgeNodeMutation()
  return <button className="create-space" onClick={async()=>{const title=window.prompt(`Name your ${kind.toLowerCase()}:`);if(title?.trim()) await create({title:title.trim(),kind,parentId})}}><Plus size={15}/>{label}</button>
}

function TreeBranch({node,depth,onSelect}:{node:KnowledgeTreeNode;depth:number;onSelect:(title:string)=>void}) {
  const {data:allNodes=[]}=useGetKnowledgeNodesQuery()
  const [expanded,setExpanded]=useState(depth<2)
  const [rename]=useRenameKnowledgeNodeMutation()
  const [move]=useMoveKnowledgeNodeMutation()
  const [reorder]=useReorderKnowledgeNodesMutation()
  const [duplicate]=useDuplicateKnowledgeNodeMutation()
  const [archive]=useArchiveKnowledgeNodeMutation()
  const [deleteNode]=useDeleteKnowledgeNodeMutation()
  const className=node.kind==='SPACE'?'space-row':node.kind==='FOLDER'?'folder-row':'note-row'
  const Icon=node.kind==='SPACE'?BookOpen:node.kind==='FOLDER'?(expanded?FolderOpen:Folder):FileText
  return <div className={node.kind==='SPACE'?'space-group':node.kind==='FOLDER'?'folder-group':'note-group'}>
    <div className={className}>
      {node.kind!=='NOTE'&&<button className="tree-toggle" aria-label={`${expanded?'Collapse':'Expand'} ${node.title}`} onClick={()=>setExpanded(!expanded)}><ChevronDown className={expanded?'':'closed-chevron'} size={13}/></button>}
      <button className="tree-select" onClick={()=>onSelect(node.title)}><Icon size={15}/><span>{node.title}</span></button>
      <details className="node-actions"><summary aria-label={`Actions for ${node.title}`}><MoreHorizontal size={14}/></summary><div className="node-action-menu">
        <button onClick={async()=>{const title=window.prompt('Rename node:',node.title);if(title?.trim()) await rename({id:node.id,title:title.trim()})}}>Rename</button>
        {node.kind!=='SPACE'&&<button onClick={async()=>{const choices=allNodes.filter(candidate=>candidate.id!==node.id&&candidate.kind!=='NOTE');const menu=choices.map((candidate,index)=>`${index+1}. ${candidate.title}`).join('\n');const selection=window.prompt(`Choose destination parent by number:\n${menu}`);if(selection!==null){const parentId=choices[Number(selection)-1]?.id;if(parentId) await move({id:node.id,parentId})}}}>Move</button>}
        <button onClick={async()=>{const siblings=allNodes.filter(candidate=>candidate.parentId===node.parentId).sort((a,b)=>a.sortOrder-b.sortOrder);const menu=siblings.map((sibling,index)=>`${index+1}. ${sibling.title}`).join('\n');const order=window.prompt(`Enter sibling order as numbers separated by commas:\n${menu}`);if(order!==null){const orderedIds=order.split(',').map(value=>siblings[Number(value.trim())-1]?.id).filter((value):value is string=>Boolean(value));await reorder({parentId:node.parentId,orderedIds})}}}>Reorder siblings</button>
        <button onClick={()=>void duplicate(node.id)}>Duplicate</button><button onClick={async()=>{if(window.confirm(`Archive “${node.title}” and its descendants?`)) await archive(node.id)}}>Archive</button>
        <button onClick={async()=>{if(window.confirm(`Permanently delete “${node.title}” and its children?`)) await deleteNode(node.id)}}>Delete</button>
      </div></details>
    </div>
    {node.kind!=='NOTE'&&expanded&&<div className="tree-children">{node.children.map(child=><TreeBranch key={child.id} node={child} depth={depth+1} onSelect={onSelect}/>)}<CreateNodeButton kind="FOLDER" parentId={node.id} label="Add folder"/><CreateNodeButton kind="NOTE" parentId={node.id} label="Add note"/></div>}
  </div>
}

function Inspector({tocActive,setTocActive,onClose}:{tocActive:string;setTocActive:(value:string)=>void;onClose:()=>void}) {
  const toc=['What is React?','Core concepts','Components','Props and state','Quick recap']
  return <aside className="right-panel" aria-label="Document intelligence"><div className="inspector-head"><span>Document intelligence</span><button className="icon-button inspector-close" aria-label="Collapse document intelligence sidebar" onClick={onClose}><ArrowRight size={16}/></button></div>
    <section className="inspector-section outline-section"><div className="inspector-title">ON THIS PAGE</div><nav className="outline-list">{toc.map((item,i)=><button key={item} className={`${tocActive===item?'outline-active':''} ${i===2||i===3?'outline-nested':''}`} onClick={()=>{setTocActive(item);document.getElementById(i===0?'what-is-react':i===1?'core-concepts':i===2?'components':i===3?'props-state':'quick-recap')?.scrollIntoView({behavior:'smooth',block:'start'})}}>{item}</button>)}</nav></section>
    <section className="inspector-section"><div className="inspector-title">BACKLINKS <span className="count-pill">2</span></div><Backlink title="React Hooks" detail="Mentions this note"/><Backlink title="Building a Todo App" detail="Links to this note"/></section>
    <section className="inspector-section"><div className="inspector-title">RELATED CONCEPTS <button className="tiny-button" aria-label="Add related concept"><Plus size={14}/></button></div><div className="related-list"><span><i className="teal-dot"/>JavaScript</span><span><i className="amber-dot"/>Virtual DOM</span><span><i className="blue-dot"/>Component Lifecycle</span></div></section>
    <section className="inspector-section property-section"><div className="inspector-title">PROPERTIES</div><Property label="Difficulty"><i className="difficulty-dot"/>Intermediate</Property><Property label="Reading time">4 min</Property><Property label="Created">Dec 8, 2026</Property><Property label="Updated">Just now</Property><Property label="Status"><span className="status-text">In progress</span></Property></section>
    <section className="review-card"><div className="review-card-heading"><span className="review-icon"><CircleHelp size={15}/></span><span><b>Review questions</b><small>Test what you know</small></span></div><div className="review-progress"><i/></div><div className="review-card-bottom"><span>2 of 4 mastered</span><button>Practice <ChevronRight size={13}/></button></div></section>
    <div className="inspector-bottom"><button><ArrowDownToLine size={14}/> Export</button><button aria-label="Close document intelligence" onClick={onClose}><ArrowRight size={16}/></button></div>
  </aside>
}

const signInSchema = z.object({
  username: z.string().trim().min(1, 'Enter the local account username.'),
  password: z.string().min(1, 'Enter the local account password.'),
})
type SignInValues = z.infer<typeof signInSchema>

function SignInDialog({ onClose }: { onClose: () => void }) {
  const dispatch = useAppDispatch()
  const [login, { isLoading }] = useLoginMutation()
  const [requestError, setRequestError] = useState('')
  const { register, handleSubmit, formState: { errors } } = useForm<SignInValues>({ resolver: zodResolver(signInSchema) })
  const submit = async (credentials: Credentials) => {
    setRequestError('')
    try {
      const currentUser = await login(credentials).unwrap()
      dispatch(setIdentity({ credentials, currentUser }))
      dispatch(api.util.invalidateTags(['KnowledgeNode']))
      onClose()
    } catch {
      setRequestError('Sign-in failed. Check the local credentials in your .env file and make sure the API is running.')
    }
  }
  return <section className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="sign-in-title">
    <div className="auth-dialog-heading"><span className="brand-mark"><Leaf size={17}/></span><button className="icon-button" aria-label="Close sign-in" onClick={onClose}><X size={17}/></button></div>
    <h2 id="sign-in-title">Connect your workspace</h2><p>Use the local account configured for the Knowtree API.</p>
    <form onSubmit={handleSubmit(submit)} noValidate>
      <label htmlFor="local-username">Username</label><input id="local-username" autoComplete="username" {...register('username')}/>{errors.username&&<small className="field-error">{errors.username.message}</small>}
      <label htmlFor="local-password">Password</label><input id="local-password" type="password" autoComplete="current-password" {...register('password')}/>{errors.password&&<small className="field-error">{errors.password.message}</small>}
      {requestError&&<p className="auth-error" role="alert">{requestError}</p>}
      <button className="auth-submit" disabled={isLoading}>{isLoading?'Connecting…':'Sign in'}</button>
    </form>
    <small className="auth-note">Credentials stay in memory for this browser session.</small>
  </section>
}

function ApiStatus(){const {isLoading,isError,isSuccess}=useGetHealthQuery(undefined,{pollingInterval:30000});const label=isLoading?'Checking API':isError?'API offline':isSuccess?'API connected':'API status';return <span className={`save-status ${isError?'api-error':''}`} title={label}><i/>{label}</span>}
function Backlink({title,detail}:{title:string;detail:string}){return <button className="backlink"><span className="backlink-file"><FileText size={14}/></span><span><b>{title}</b><small>{detail}</small></span><ChevronRight size={13}/></button>}
function Property({label,children}:{label:string;children:ReactNode}){return <div className="property-row"><span>{label}</span><b>{children}</b></div>}
function ConceptLink({children}:{children:ReactNode}){return <button className="concept-link"><BookOpen size={13}/>{children}</button>}
function ToolButton({icon,label,active,dropdown,onClick}:{icon:ReactNode;label:string;active?:boolean;dropdown?:boolean;onClick?:()=>void}){return <button className={`tool-button ${active?'tool-active':''}`} aria-label={label} title={label} onClick={onClick}>{icon}{dropdown&&<ChevronDown className="tool-chevron" size={11}/>}</button>}
function NavItem({icon,label,active,onClick,badge}:{icon:ReactNode;label:string;active:boolean;onClick:()=>void;badge?:string}){return <button className={`nav-item ${active?'nav-active':''}`} onClick={onClick}>{icon}<span>{label}</span>{badge&&<small className="nav-badge">{badge}</small>}</button>}

export default App
