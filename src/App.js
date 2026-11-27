import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, OrbitControls, Stars } from "@react-three/drei";
import { profile, about } from "./data/config.js";
import { projects as initialProjects } from "./data/projects.js";
import { skillGroups } from "./data/skills.js";

const h = React.createElement;
const STORE_KEY = "portfolio-orteguillaaa-projects-v1";
const sectionIds = ["inicio", "proyectos", "habilidades", "sobre-mi", "contacto"];
const sectionNames = ["Inicio", "Proyectos", "Habilidades", "Sobre mí", "Contacto"];
const readStored = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

function Scene({ lowPower }) {
  const group = useRef();
  const knot = useRef();
  const frame = useRef();
  const pointerRef = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onPointerMove = event => {
      pointerRef.current.x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerRef.current.y = 1 - (event.clientY / Math.max(1, window.innerHeight)) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);
  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    const scroll = Math.min(window.scrollY / Math.max(1, document.body.scrollHeight - innerHeight), 1);
    const ease = 1 - Math.exp(-delta * 4.2);
    const motion = lowPower ? 0.42 : 1;
    group.current.rotation.y += ((pointerRef.current.x * 0.2 + scroll * 0.62) - group.current.rotation.y) * ease;
    group.current.rotation.x += ((-pointerRef.current.y * 0.12 + scroll * 0.12) - group.current.rotation.x) * ease;
    if (knot.current) {
      knot.current.rotation.x += delta * 0.16 * motion;
      knot.current.rotation.y += delta * 0.28 * motion + (scroll * 0.5 - knot.current.rotation.y) * ease * 0.12;
      knot.current.scale.setScalar((lowPower ? 1.18 : 1.24) * (1 + Math.sin(t * 0.75) * 0.018));
    }
    if (frame.current) frame.current.rotation.z -= delta * 0.055 * motion;
  });
  const dots = useMemo(() => Array.from({ length: lowPower ? 50 : 100 }, (_, i) => {
    const a = i * 2.399;
    const r = 1.8 + (i % 13) * 0.105;
    return [Math.cos(a) * r, Math.sin(a * 1.2) * 1.1, Math.sin(a) * r];
  }), [lowPower]);
  return h("group", { ref: group },
    h(Stars, { radius: 48, depth: 24, count: lowPower ? 250 : 700, factor: 2.1, saturation: 0, fade: true, speed: 0.2 }),
    h("group", { position: [1.2, 0.05, 0] },
      h(Float, { speed: lowPower ? 0.48 : 1.15, rotationIntensity: lowPower ? 0.1 : 0.24, floatIntensity: lowPower ? 0.1 : 0.28 },
        h("mesh", { ref: knot, scale: 1.24 },
          h("torusKnotGeometry", { args: [0.82, 0.025, 220, 16, 2, 5] }),
          h("meshStandardMaterial", { color: "#ff8a70", emissive: "#742719", emissiveIntensity: 0.28, metalness: 0.62, roughness: 0.3 })
        )
      ),
      h("mesh", { ref: frame, rotation: [0.6, 0.15, 0], scale: 1.85 },
        h("torusGeometry", { args: [1, 0.006, 8, 120] }),
        h("meshBasicMaterial", { color: "#a9f4d4", transparent: true, opacity: 0.5 })
      ),
      h("mesh", { rotation: [0.1, 0.7, 0], scale: 2.45 },
        h("torusGeometry", { args: [1, 0.003, 6, 96] }),
        h("meshBasicMaterial", { color: "#8d98a6", transparent: true, opacity: 0.26 })
      ),
      h("mesh", { position: [-1.18, 0.82, 0.25], rotation: [0.22, 0.3, 0.28] },
        h("boxGeometry", { args: [0.25, 0.25, 0.25] }),
        h(MeshDistortMaterial, { color: "#d9e8e4", metalness: 0.8, roughness: 0.3, distort: lowPower ? 0.06 : 0.12, speed: lowPower ? 0.5 : 1.5 })
      ),
      h("mesh", { position: [1.4, -0.85, -0.1], rotation: [0.4, 0.5, 0.18] },
        h("boxGeometry", { args: [0.16, 0.16, 0.16] }),
        h("meshStandardMaterial", { color: "#ff684a", emissive: "#6c2017", emissiveIntensity: 0.45, metalness: 0.65, roughness: 0.3 })
      ),
      h("points", null,
        h("bufferGeometry", null,
          h("bufferAttribute", { attach: "attributes-position", args: [new Float32Array(dots.flat()), 3] })
        ),
        h("pointsMaterial", { size: 0.035, color: "#a9f4d4", sizeAttenuation: true, transparent: true, opacity: 0.58 })
      )
    )
  );
}

function Backdrop({ paused, lowPower, enabled }) {
  const [failed, setFailed] = useState(false);
  if (!enabled || failed) return h("div", { className: "scene-fallback", "aria-hidden": true });
  return h("div", { className: "scene-layer", "aria-hidden": true },
    h(Canvas, {
      dpr: lowPower ? [0.7, 1] : [1, 1.45],
      frameloop: paused ? "demand" : "always",
      camera: { position: [0, 0, 6.7], fov: 43 },
      gl: { antialias: !lowPower, alpha: true, powerPreference: lowPower ? "low-power" : "high-performance" },
      onCreated: ({ gl }) => {
        gl.setClearColor("#0a0d12", 0);
        gl.domElement.addEventListener("webglcontextlost", event => {
          event.preventDefault();
          setFailed(true);
        });
      },
      fallback: h("div", { className: "scene-fallback" }),
    },
      h("ambientLight", { intensity: 0.72 }),
      h("pointLight", { position: [4, 4, 4], intensity: 16, color: "#ff7457", distance: 12 }),
      h("pointLight", { position: [-5, -2, 2], intensity: 11, color: "#88dfc3", distance: 13 }),
      h(Scene, { lowPower }),
      h(OrbitControls, { enableZoom: false, enablePan: false, enableRotate: false })
    )
  );
}

function Action({ children, onClick, className = "", type = "button", ...rest }) {
  return h("button", { type, className: "button " + className, onClick, ...rest }, children);
}
function Mark({ children }) { return h("span", { className: "eyebrow" }, children); }
function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

function ProjectCard({ project, onOpen, onFilter }) {
  return h("article", { className: "project-card" },
    h("div", { className: "project-art " + (project.id === "pulso" ? "art-pulse" : project.id === "gota" ? "art-gota" : "art-generic"), "aria-hidden": true },
      h("span", { className: "art-index" }, project.id === "gota" ? "01" : project.id === "pulso" ? "02" : "↗"),
      h("div", { className: "art-orbit" }, h("i"), h("i"), h("i"))
    ),
    h("div", { className: "project-meta" },
      h("span", { className: "mono" }, project.category || "Proyecto"),
      project.needsDetails ? h("span", { className: "tag-soft" }, "Ficha por completar") : null
    ),
    h("h3", null, project.title),
    h("p", { className: "muted project-summary" }, project.summary || "Proyecto de desarrollo de software."),
    project.source === "github" ? h("div", { className: "repo-meta mono" },
      h("span", null, "★ " + (project.stars || 0)),
      h("span", null, project.language || "Sin lenguaje principal"),
      h("span", null, "Actualizado " + formatDate(project.updatedAt))
    ) : null,
    h("div", { className: "tag-row" }, (project.technologies || []).map((tag, i) =>
      h("button", { type: "button", key: tag + i, className: "tech-tag", onClick: e => { e.stopPropagation(); onFilter(tag); }, "aria-label": "Filtrar por " + tag }, tag)
    )),
    h("div", { className: "project-card-actions" },
      h("button", { type: "button", className: "card-foot", onClick: () => onOpen(project), "aria-label": "Explorar la ficha de " + project.title }, h("span", null, "Explorar ficha"), h("span", { className: "arrow" }, "↗")),
      project.demo ? h("a", { className: "project-live-link", href: project.demo, target: "_blank", rel: "noreferrer" }, "Abrir demo ↗") : h("span", { className: "project-link-note" }, "Demo por añadir")
    )
  );
}

function ModalShell({ title, eyebrow, onClose, children, wide = false }) {
  useEffect(() => {
    const onKey = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return h("div", { className: "modal-scrim", onMouseDown: e => { if (e.target === e.currentTarget) onClose(); } },
    h("section", { className: "modal-panel" + (wide ? " modal-wide" : ""), role: "dialog", "aria-modal": true, "aria-labelledby": "modal-title" },
      h("div", { className: "modal-top" },
        h("div", null, h(Mark, null, eyebrow), h("h2", { id: "modal-title" }, title)),
        h(Action, { className: "icon-button", onClick: onClose, "aria-label": "Cerrar" }, "×")
      ),
      children
    )
  );
}

function ProjectDetails({ project, onClose, onEdit }) {
  const placeholder = "Por completar con tus datos.";
  return h(ModalShell, { title: project.title, eyebrow: project.category || "Proyecto", onClose, wide: true },
    h("p", { className: "detail-lead" }, project.summary),
    h("div", { className: "detail-grid" },
      [["El reto", project.problem || placeholder], ["La solución", project.solution || placeholder], ["Arquitectura", project.architecture || placeholder], ["Retos técnicos", project.challenges || placeholder]].map(([title, body]) =>
        h("div", { className: "detail-block", key: title }, h(Mark, null, title), h("p", null, body))
      )
    ),
    h("div", { className: "detail-bottom" },
      h("div", { className: "tag-row" }, (project.technologies || []).length ? project.technologies.map((t, i) => h("span", { className: "tech-tag", key: t + i }, t)) : h("span", { className: "muted small" }, "Tecnologías pendientes de confirmar")),
      h("div", { className: "button-row" },
        project.github ? h("a", { className: "button button-quiet", href: project.github, target: "_blank", rel: "noreferrer" }, "Código en GitHub ↗") : null,
        project.demo ? h("a", { className: "button button-primary", href: project.demo, target: "_blank", rel: "noreferrer" }, "Ver demo ↗") : null,
        h(Action, { className: "button-quiet", onClick: () => onEdit(project) }, "Editar ficha")
      )
    )
  );
}

function ProjectForm({ onClose, onSave, initial }) {
  const [jsonText, setJsonText] = useState("");
  const [jsonError, setJsonError] = useState("");
  const [mode, setMode] = useState("form");
  function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const title = String(data.get("title") || "").trim();
    const repository = String(data.get("github") || "").trim();
    if (!title) return;
    const id = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "proyecto";
    onSave({
      id: id + "-" + Date.now().toString(36), title,
      summary: String(data.get("summary") || "").trim(),
      problem: String(data.get("problem") || "").trim(),
      solution: String(data.get("solution") || "").trim(),
      architecture: String(data.get("architecture") || "").trim(),
      challenges: String(data.get("challenges") || "").trim(),
      technologies: String(data.get("technologies") || "").split(",").map(x => x.trim()).filter(Boolean),
      github: repository, demo: String(data.get("demo") || "").trim(),
      category: String(data.get("category") || "Proyecto"),
      featured: data.get("featured") === "on", source: "localStorage",
    });
    onClose();
  }
  function importJson() {
    try {
      const parsed = JSON.parse(jsonText);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      if (!list.length || list.some(item => !item.title)) throw new Error("Cada proyecto necesita un título.");
      list.forEach(item => onSave({
        id: item.id || (String(item.title).toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString(36)),
        category: "Proyecto", technologies: [], featured: false, source: "localStorage", ...item,
      }));
      onClose();
    } catch (error) { setJsonError(error.message || "No se pudo leer ese JSON."); }
  }
  return h(ModalShell, { title: "Añadir proyecto", eyebrow: "Galería editable", onClose, wide: true },
    h("div", { className: "mode-tabs", role: "tablist", "aria-label": "Forma de añadir" },
      h("button", { className: mode === "form" ? "mode-tab active" : "mode-tab", onClick: () => setMode("form"), role: "tab", "aria-selected": mode === "form" }, "Formulario"),
      h("button", { className: mode === "json" ? "mode-tab active" : "mode-tab", onClick: () => setMode("json"), role: "tab", "aria-selected": mode === "json" }, "Pegar JSON")
    ),
    mode === "form" ? h("form", { className: "project-form", onSubmit: submit },
      h("label", null, "Título *", h("input", { name: "title", required: true, placeholder: "Nombre del proyecto", defaultValue: initial?.title || "" })),
      h("label", null, "Resumen", h("textarea", { name: "summary", rows: 2, placeholder: "Qué hace y para quién", defaultValue: initial?.summary || "" })),
      h("div", { className: "form-two" },
        h("label", null, "Repositorio GitHub", h("input", { name: "github", type: "url", placeholder: "https://github.com/usuario/repositorio", defaultValue: initial?.github || "" })),
        h("label", null, "Demo en vivo", h("input", { name: "demo", type: "url", placeholder: "https://…", defaultValue: initial?.demo || "" }))
      ),
      h("div", { className: "form-two" },
        h("label", null, "Tecnologías, separadas por comas", h("input", { name: "technologies", placeholder: "Java, React, SQL…", defaultValue: (initial?.technologies || []).join(", ") })),
        h("label", null, "Categoría", h("input", { name: "category", placeholder: "Aplicación web", defaultValue: initial?.category || "" }))
      ),
      h("details", { className: "form-details" }, h("summary", null, "Añadir contexto para la ficha detallada"),
        h("label", null, "Problema", h("textarea", { name: "problem", rows: 2, defaultValue: initial?.problem || "" })),
        h("label", null, "Solución", h("textarea", { name: "solution", rows: 2, defaultValue: initial?.solution || "" })),
        h("label", null, "Arquitectura", h("textarea", { name: "architecture", rows: 2, defaultValue: initial?.architecture || "" })),
        h("label", null, "Retos técnicos", h("textarea", { name: "challenges", rows: 2, defaultValue: initial?.challenges || "" }))
      ),
      h("label", { className: "check-label" }, h("input", { type: "checkbox", name: "featured", defaultChecked: !!initial?.featured }), " Destacar este proyecto"),
      h("div", { className: "form-actions" }, h(Action, { className: "button-quiet", onClick: onClose }, "Cancelar"), h(Action, { className: "button-primary", type: "submit" }, "Guardar proyecto"))
    ) : h("div", { className: "json-import" },
      h("p", { className: "muted small" }, "Pega un objeto o una lista JSON. Los proyectos se añadirán a esta galería y se guardarán en este navegador."),
      h("textarea", { value: jsonText, onChange: e => { setJsonText(e.target.value); setJsonError(""); }, rows: 10, placeholder: '[{"title":"Mi proyecto","summary":"…","technologies":["React"]}]' }),
      jsonError ? h("p", { className: "error-text", role: "alert" }, jsonError) : null,
      h("div", { className: "form-actions" }, h(Action, { className: "button-quiet", onClick: onClose }, "Cancelar"), h(Action, { className: "button-primary", onClick: importJson }, "Importar JSON"))
    ),
    h("p", { className: "form-note" }, "El formulario no publica nada. Los cambios quedan en localStorage; usa «Exportar JSON» para pasarlos al archivo de datos.")
  );
}

function CommandPalette({ onClose, onJump, onGitHub, onCopy, onSearch }) {
  const [query, setQuery] = useState("");
  const input = useRef(null);
  useEffect(() => { input.current?.focus(); }, []);
  const commands = [
    ...sectionIds.map((id, i) => ({ label: "Ir a " + sectionNames[i], detail: "Sección", run: () => onJump(id) })),
    { label: "Buscar proyectos", detail: "Filtrar galería", run: () => onSearch() },
    { label: "Abrir GitHub", detail: profile.githubUsername, run: onGitHub },
    { label: "Copiar correo", detail: profile.email, run: onCopy },
  ].filter(c => (c.label + c.detail).toLowerCase().includes(query.toLowerCase()));
  return h(ModalShell, { title: "¿Qué estás buscando?", eyebrow: "Paleta de comandos · Esc para cerrar", onClose },
    h("input", { ref: input, className: "command-input", value: query, onChange: e => setQuery(e.target.value), placeholder: "Escribe una acción…", "aria-label": "Buscar un comando" }),
    h("div", { className: "command-list" }, commands.map((c, i) => h("button", { key: c.label, className: "command-item", onClick: () => { c.run(); onClose(); } },
      h("span", null, c.label), h("small", null, c.detail), i < 5 ? h("kbd", null, "↵") : null
    )), commands.length ? null : h("p", { className: "muted small" }, "No hay resultados."))
  );
}

function App() {
  const [stored, setStored] = useState(readStored);
  const [selected, setSelected] = useState(null);
  const [adding, setAdding] = useState(false);
  const [palette, setPalette] = useState(false);
  const [paused, setPaused] = useState(false);
  const [lowPower, setLowPower] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false);
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");
  const [sync, setSync] = useState({ loading: false, message: "", repos: [] });
  const [sceneEnabled, setSceneEnabled] = useState(true);
  const [editing, setEditing] = useState(null);
  const searchRef = useRef(null);
  const localProjects = useMemo(() => {
    const overrides = new Map(stored.map(p => [p.id, p]));
    return [...initialProjects.map(p => overrides.get(p.id) || p), ...stored.filter(p => !initialProjects.some(base => base.id === p.id))];
  }, [stored]);
  const allProjects = useMemo(() => [...localProjects, ...sync.repos], [localProjects, sync.repos]);
  const tags = useMemo(() => Array.from(new Set(allProjects.flatMap(p => p.technologies || []))).sort(), [allProjects]);
  const visibleProjects = useMemo(() => allProjects.filter(p => {
    const searchMatch = (p.title + " " + (p.summary || "") + " " + (p.technologies || []).join(" ")).toLowerCase().includes(query.toLowerCase());
    const tagMatch = !filter || (p.technologies || []).some(t => t.toLowerCase() === filter.toLowerCase());
    return searchMatch && tagMatch;
  }), [allProjects, query, filter]);

  useEffect(() => { localStorage.setItem(STORE_KEY, JSON.stringify(stored)); }, [stored]);
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!media) return;
    const onChange = event => setLowPower(event.matches);
    media.addEventListener?.("change", onChange);
    return () => media.removeEventListener?.("change", onChange);
  }, []);
  useEffect(() => {
    const handle = e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette(v => !v); }
      if (e.key === "Escape") { setPalette(false); setAdding(false); setSelected(null); }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => setToast(""), 2800);
      return () => clearTimeout(id);
    }
  }, [toast]);
  const jump = useCallback(id => document.getElementById(id)?.scrollIntoView({ behavior: paused ? "auto" : "smooth" }), [paused]);
  const copyEmail = useCallback(async () => {
    if (profile.email.startsWith("[")) { setToast("Completa tu correo en src/data/config.js."); return; }
    try { await navigator.clipboard.writeText(profile.email); setToast("Correo copiado."); }
    catch { setToast("No se pudo copiar el correo en este navegador."); }
  }, []);
  const saveProject = useCallback(project => {
    setStored(prev => {
      const next = prev.some(p => p.id === project.id) ? prev.map(p => p.id === project.id ? project : p) : [...prev, project];
      localStorage.setItem(STORE_KEY, JSON.stringify(next));
      return next;
    });
    setToast("Proyecto guardado en este navegador.");
  }, []);
  const editProject = useCallback(project => { setSelected(null); setEditing(project); setAdding(true); }, []);
  const exportProjects = useCallback(async () => {
    const data = JSON.stringify(stored, null, 2);
    try { await navigator.clipboard.writeText(data); setToast("JSON de proyectos copiado."); }
    catch {
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = "mis-proyectos.json"; a.click();
      URL.revokeObjectURL(url); setToast("JSON exportado.");
    }
  }, [stored]);
  const syncGithub = useCallback(async () => {
    setSync(s => ({ ...s, loading: true, message: "" }));
    try {
      const response = await fetch("https://api.github.com/users/" + encodeURIComponent(profile.githubUsername) + "/repos?sort=updated&per_page=8", { headers: { Accept: "application/vnd.github+json" } });
      if (!response.ok) throw new Error(response.status === 403 ? "GitHub ha limitado temporalmente las consultas." : "GitHub no está disponible ahora.");
      const repos = await response.json();
      const mapped = repos.filter(r => !r.fork).map(r => ({
        id: "github-" + r.id, title: r.name, category: "Repositorio público",
        summary: r.description || "Repositorio público de GitHub.",
        technologies: r.language ? [r.language] : [], github: r.html_url, demo: r.homepage || "",
        featured: false, source: "github", stars: r.stargazers_count,
        updatedAt: r.updated_at, language: r.language, problem: "", solution: "", architecture: "", challenges: "",
      }));
      setSync({ loading: false, message: mapped.length ? "Repositorios públicos sincronizados." : "No se encontraron repositorios públicos recientes.", repos: mapped });
    } catch (err) {
      setSync(s => ({ ...s, loading: false, message: (err.message || "No se pudo conectar con GitHub") + " Se mantienen los proyectos locales." }));
    }
  }, []);
  const scrollToSearch = () => { jump("proyectos"); setTimeout(() => searchRef.current?.focus(), 500); };
  const visibleGroups = skillGroups.map(group => {
    const dynamicItems = Array.from(new Set(allProjects.flatMap(p => p.technologies || []))).filter(tag => {
      const lower = tag.toLowerCase();
      if (group.id === "languages") return ["javascript", "typescript", "java", "kotlin", "python", "c#", "c++", "php", "swift", "dart"].includes(lower);
      if (group.id === "multiplatform") return ["react", "react native", "flutter", "android", "html", "css", "vue", "angular"].includes(lower);
      if (group.id === "backend") return ["node.js", "express", "spring", "django", "sql", "mongodb", "postgresql", "firebase", "api"].includes(lower);
      return true;
    });
    return { ...group, items: Array.from(new Set([...group.items, ...dynamicItems])) };
  }).filter(group => group.items.length || group.highlights?.length);

  return h(React.Fragment, null,
    h(Backdrop, { paused, lowPower, enabled: sceneEnabled }),
    h("div", { className: "site-shell" },
      h("header", { className: "topbar" },
        h("a", { className: "brand", href: "#inicio", onClick: e => { e.preventDefault(); jump("inicio"); }, "aria-label": "Ir al inicio" }, h("span", { className: "brand-mark" }, "O"), h("span", null, "PORTAFOLIO", h("span", { className: "brand-dot" }, "."))),
        h("nav", { className: "main-nav", "aria-label": "Navegación principal" }, sectionIds.slice(1, 5).map((id, i) => h("a", { href: "#" + id, key: id }, sectionNames[i + 1]))),
        h("div", { className: "top-actions" },
          h("a", { className: "github-link", href: profile.githubUrl, target: "_blank", rel: "noreferrer" }, "GitHub ↗"),
          h(Action, { className: "command-hint", onClick: () => setPalette(true), "aria-label": "Abrir paleta de comandos" }, h("span", null, "⌘ K"))
        )
      ),
      h("main", null,
        h("section", { className: "hero section-wrap", id: "inicio" },
          h("div", { className: "hero-copy" },
            h(Mark, null, "JUAN CARLOS ORTEGA · HUELVA"),
            h("h1", null, "Desarrollador", h("br"), h("span", { className: "title-accent" }, "Multiplataforma.")),
            h("p", { className: "hero-intro" }, "Técnico Superior en DAM y estudiante de 3.º de Ingeniería Informática, con orientación a Ingeniería del Software. He participado en desarrollo y mantenimiento web durante mis prácticas en Regisof."),
            h("div", { className: "hero-actions" },
              h(Action, { className: "button-primary", onClick: () => jump("proyectos") }, "Explorar proyectos", h("span", { className: "arrow" }, "↘")),
              h("a", { className: "button button-quiet", href: profile.githubUrl, target: "_blank", rel: "noreferrer" }, "Mi GitHub ↗"),
              h("a", { className: "button button-quiet", href: "mailto:" + profile.email }, "Escríbeme ↗")
            ),
            h("div", { className: "hero-note" }, h("span", { className: "status-dot" }), h("span", null, profile.availability))
          ),
          h("div", { className: "hero-aside" },
            h("div", { className: "scene-label" }, h("span", { className: "mono" }, "FIG. 01 — SISTEMA EN MOVIMIENTO"), h("span", null, "WebGL / interacción")),
            h("div", { className: "scene-caption" }, "Una idea toma forma cuando cada parte encuentra su sitio.")
          ),
          h("a", { className: "scroll-cue", href: "#proyectos", "aria-label": "Bajar a proyectos" }, h("span", null, "DESLIZA"), h("span", { className: "scroll-line" }))
        ),
        h("section", { className: "section-wrap projects-section", id: "proyectos" },
          h("div", { className: "section-heading" },
            h("div", null, h(Mark, null, "01 / TRABAJO"), h("h2", null, "Proyectos seleccionados", h("span", { className: "title-accent" }, "."))),
            h("p", { className: "section-intro muted" }, "Una galería viva: añade un proyecto, pega su información y aparecerá sin tocar el diseño.")
          ),
          h("div", { className: "projects-tools" },
            h("label", { className: "search-field" }, h("span", { "aria-hidden": true }, "⌕"), h("input", { ref: searchRef, value: query, onChange: e => setQuery(e.target.value), placeholder: "Buscar proyecto o tecnología", "aria-label": "Buscar proyectos" })),
            h("div", { className: "filter-list", "aria-label": "Filtrar por tecnología" },
              h("button", { className: !filter ? "filter-chip active" : "filter-chip", onClick: () => setFilter("") }, "Todos"),
              tags.map(t => h("button", { key: t, className: filter === t ? "filter-chip active" : "filter-chip", onClick: () => setFilter(filter === t ? "" : t) }, t))
            ),
            h("div", { className: "project-actions" },
              h(Action, { className: "button-quiet", onClick: syncGithub, disabled: sync.loading }, sync.loading ? "Conectando…" : "↻ Sincronizar GitHub"),
              h(Action, { className: "button-quiet", onClick: exportProjects }, "Exportar JSON"),
              h(Action, { className: "button-primary", onClick: () => { setEditing(null); setAdding(true); } }, "+ Añadir proyecto")
            )
          ),
          sync.message ? h("p", { className: "sync-message", role: "status" }, sync.message) : null,
          h("div", { className: "project-grid" }, visibleProjects.map(p => h(ProjectCard, { key: p.id, project: p, onOpen: setSelected, onFilter: tag => { setFilter(tag); jump("proyectos"); } }))),
          visibleProjects.length === 0 ? h("div", { className: "empty-state" }, h("span", { className: "empty-symbol" }, "∅"), h("h3", null, "No hay proyectos con este filtro"), h("p", { className: "muted" }, "Prueba otra búsqueda o añade un proyecto desde aquí."), h(Action, { className: "button-quiet", onClick: () => { setFilter(""); setQuery(""); } }, "Limpiar filtros")) : null,
          h("div", { className: "inline-note" }, h("span", { className: "note-line" }), "Tus proyectos añadidos se guardan solo en este navegador. Exporta el JSON para conservarlos en el código.")
        ),
        h("section", { className: "section-wrap skills-section", id: "habilidades" },
          h("div", { className: "section-heading" },
            h("div", null, h(Mark, null, "02 / CAPACIDADES"), h("h2", null, "Una base que sigue creciendo", h("span", { className: "title-accent" }, "."))),
            h("p", { className: "section-intro muted" }, "Formación y experiencia práctica; las tecnologías de tus proyectos se pueden explorar con filtros.")
          ),
          h("div", { className: "skill-intro-grid" },
            h("div", { className: "skill-anchor" }, h("span", { className: "skill-number" }, "DAM"), h("div", null, h("h3", null, "Desarrollo multiplataforma"), h("p", { className: "muted" }, "Formación técnica para construir aplicaciones de principio a fin."))),
            h("div", { className: "skill-anchor" }, h("span", { className: "skill-number" }, "SE"), h("div", null, h("h3", null, "Ingeniería del Software"), h("p", { className: "muted" }, "Formación universitaria actual con foco en diseño y evolución de software.")))
          ),
          h("div", { className: "skill-groups" }, visibleGroups.map(group => h("div", { className: "skill-group", key: group.id },
            h("div", { className: "skill-group-head" }, h("h3", null, group.title), h("p", { className: "muted small" }, group.description)),
            group.highlights?.length ? h("div", { className: "skill-highlights" }, group.highlights.map(item => h("span", { className: "skill-note", key: item }, item))) : null,
            group.items.length ? h("div", { className: "tag-row" }, group.items.map(item => h("button", { key: item, className: filter === item ? "skill-chip active" : "skill-chip", onClick: () => { setFilter(filter === item ? "" : item); jump("proyectos"); } }, item, h("span", { className: "chip-arrow" }, "↗")))) : null
          ))),
          h("div", { className: "skills-hint" }, h("span", null, "↗"), " Al añadir tecnologías a una ficha, aparecerán aquí como filtros de proyectos.")
        ),
        h("section", { className: "section-wrap about-section", id: "sobre-mi" },
          h("div", { className: "section-heading" }, h("div", null, h(Mark, null, "03 / PERFIL PROFESIONAL"), h("h2", null, "Aprender haciendo", h("span", { className: "title-accent" }, ".")))),
          h("p", { className: "about-summary" }, about.professionalSummary),
          h("div", { className: "timeline" },
            h("div", { className: "timeline-item" }, h("span", { className: "timeline-index mono" }, "01"), h("div", null, h(Mark, null, "AHORA"), h("h3", null, about.currentStudies), h("p", { className: "muted" }, about.focus + "."))),
            h("div", { className: "timeline-item" }, h("span", { className: "timeline-index mono" }, "02"), h("div", null, h(Mark, null, "TITULACIÓN"), h("h3", null, about.priorStudies), h("p", { className: "muted" }, "I.E.S. La Marisma · Huelva · 2024")))
          ),
          h("div", { className: "experience-card" },
            h("div", { className: "experience-heading" }, h("div", null, h(Mark, null, "EXPERIENCIA"), h("h3", null, about.experience.role)), h("div", { className: "experience-date mono" }, about.experience.company, h("br"), about.experience.period)),
            h("ul", { className: "experience-points" }, about.experience.responsibilities.map((item, i) => h("li", { key: i }, item)))
          ),
          h("div", { className: "education-heading" }, h(Mark, null, "FORMACIÓN Y EDUCACIÓN"), h("span", { className: "mono" }, "SELECCIÓN")),
          h("div", { className: "education-grid" }, about.education.map((item, i) => h("article", { className: "education-item" + (item.highlight ? " education-highlight" : ""), key: item.title + i },
            h("span", { className: "education-date mono" }, item.date),
            h("h3", null, item.title),
            h("p", { className: "muted" }, item.institution)
          ))),
          h("div", { className: "additional-grid" },
            h("div", { className: "additional-card" }, h(Mark, null, "CURSOS"), h("ul", { className: "compact-list" }, about.courses.map(item => h("li", { key: item.title }, h("span", null, item.title), h("small", null, item.detail))))),
            h("div", { className: "additional-card" }, h(Mark, null, "IDIOMAS"), h("ul", { className: "compact-list" }, about.languages.map(item => h("li", { key: item.title }, h("span", null, item.title), h("small", null, item.detail)))))
          ),
          h("div", { className: "human-block" },
            h("div", null, h(Mark, null, "MÁS ALLÁ DEL CÓDIGO"), h("h3", null, "También hace falta salir a tomar aire.")),
            h("p", { className: "muted" }, about.personal),
            h("div", { className: "interest-list" }, ["Tecnología", "Música", "Idiomas", "Gym", "Viajes", "Planes con colegas"].map((x, i) => h("span", { key: x }, h("i", null, "0" + (i + 1)), x)))
          )
        ),
        h("section", { className: "section-wrap contact-section", id: "contacto" },
          h("div", { className: "contact-card" },
            h("div", { className: "contact-copy" }, h(Mark, null, "04 / SIGUIENTE PASO"), h("h2", null, "¿Construimos algo útil?"), h("p", { className: "muted" }, profile.availability + ". Si tienes una oportunidad o quieres hablar de tecnología, escríbeme."),
              h("div", { className: "contact-actions" },
                h("a", { className: "button button-primary", href: "mailto:" + profile.email }, "Enviar correo ↗"),
                h(Action, { className: "button-quiet", onClick: copyEmail }, "Copiar correo"),
                h("a", { className: "button button-quiet", href: profile.githubUrl, target: "_blank", rel: "noreferrer" }, "Ver GitHub ↗"),
                profile.cvUrl ? h("a", { className: "button button-quiet", href: profile.cvUrl, target: "_blank" }, "Ver / imprimir CV ↗") : null
              ),
              h("a", { className: "contact-email", href: "mailto:" + profile.email }, profile.email)
            ),
            h("div", { className: "contact-signal", "aria-hidden": true }, h("div", { className: "signal-ring ring-one" }), h("div", { className: "signal-ring ring-two" }), h("span", null, "O"))
          )
        )
      ),
      h("footer", { className: "footer section-wrap" }, h("a", { className: "brand", href: "#inicio", onClick: e => { e.preventDefault(); jump("inicio"); } }, h("span", { className: "brand-mark" }, "O"), h("span", null, "PORTAFOLIO", h("span", { className: "brand-dot" }, "."))), h("p", null, "Hecho con intención · React + Three.js"), h("a", { href: profile.githubUrl, target: "_blank", rel: "noreferrer" }, "Orteguillaaa en GitHub ↗")),
      h("div", { className: "motion-controls", "aria-label": "Controles de movimiento" },
        h(Action, { className: "motion-button motion-label", onClick: () => setPaused(v => !v), title: paused ? "Reanudar animación 3D" : "Pausar animación 3D", "aria-label": paused ? "Activar animación 3D" : "Pausar animación 3D", "aria-pressed": paused }, paused ? "▶ Activar 3D" : "Ⅱ Pausar"),
        h(Action, { className: "motion-button", onClick: () => setLowPower(v => !v), title: lowPower ? "Desactivar modo de bajo consumo" : "Activar modo de bajo consumo", "aria-label": lowPower ? "Desactivar modo de bajo consumo" : "Activar modo de bajo consumo", "aria-pressed": lowPower }, lowPower ? "Eco" : "↘"),
        h(Action, { className: "motion-button scene-toggle", onClick: () => setSceneEnabled(v => !v), title: sceneEnabled ? "Desactivar escena 3D" : "Activar escena 3D", "aria-pressed": sceneEnabled }, sceneEnabled ? "3D" : "2D")
      ),
      toast ? h("div", { className: "toast", role: "status" }, toast) : null,
      selected ? h(ProjectDetails, { project: selected, onClose: () => setSelected(null), onEdit: editProject }) : null,
      adding ? h(ProjectForm, { initial: editing, onClose: () => { setAdding(false); setEditing(null); }, onSave: project => {
        if (editing) {
          saveProject({ ...editing, ...project, id: editing.id });
        } else saveProject(project);
      } }) : null,
      palette ? h(CommandPalette, { onClose: () => setPalette(false), onJump: jump, onGitHub: () => window.open(profile.githubUrl, "_blank", "noopener"), onCopy: copyEmail, onSearch: scrollToSearch }) : null
    )
  );
}

export default App;
