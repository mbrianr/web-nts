import { Suspense, lazy, useMemo } from 'react';
import type { ReactNode } from 'react';
import { marked } from 'marked';
import { useNts } from './store';
import { REPO, RELEASES, STATUS_META, VERSION } from './data';
/* The graph (and Three.js) loads only when this note opens. */
const BrainGraph = lazy(() => import('./BrainGraph'));
import {
  DrawLab,
  ExportLab,
  FolderLab,
  LinkLab,
  MarkdownLab,
  OfflineLab,
  SearchLab,
  ShortcutsLab,
  StatusLab,
  TagLab,
} from './demos';

function Go({ id, children }: { id: string; children: string }) {
  const { select } = useNts();
  return (
    <button type="button" className="w-inline-link" onClick={() => select(id)}>
      {children}
    </button>
  );
}

function Intro() {
  return (
    <>
      <p>
        <strong>nts</strong> es una app de escritorio para escribir en markdown. Abres una nota, escribes y cierras:
        sin botón de guardar, sin pantalla de bienvenida y sin carpetas a medias. Lo que escribes se queda.
      </p>
      <p>
        Esta página es la app en el navegador. La barra lateral, la lista y el editor funcionan: cambia de nota, filtra
        por carpeta o etiqueta, ordena por estado o abre el grafo. Cada nota explica una parte real de nts y algunas
        llevan una demo que se puede usar.
      </p>
      <h2>Qué puedes probar</h2>
      <ul>
        <li>Escribir en markdown y ver la previa.</li>
        <li>Ordenar con carpetas anidadas, etiquetas y cuatro estados.</li>
        <li>Enlazar notas con <code>{'[[título]]'}</code> y leer los backlinks.</li>
        <li>Buscar en la lista y abrir el grafo.</li>
        <li>Apagar la red, seguir editando y reconectar.</li>
      </ul>
      <h2>Descargar</h2>
      <p>
        nts funciona en Windows y Linux. La versión es la {VERSION} y las descargas están en{' '}
        <a href={RELEASES} target="_blank" rel="noreferrer">las releases</a>. El código está en{' '}
        <a href={REPO} target="_blank" rel="noreferrer">GitHub</a>.
      </p>
      <p>
        Para usar la app de escritorio hace falta una cuenta (email o GitHub). Los datos viven en la API y en una
        caché por cuenta en tu equipo, para que puedas escribir sin conexión.
      </p>
      <p>
        Empieza por <Go id="escribir">Escribir en markdown</Go> o abre <Go id="grafo">el grafo</Go>.
      </p>
    </>
  );
}

function MarkdownNote() {
  return (
    <>
      <p>
        El editor es <strong>CodeMirror 6</strong>, el mismo en la app y en esta demo. Escribes markdown y la vista
        previa se actualiza sola. Prueba la barra de formato: actúa sobre la selección, como en la app.
      </p>
      <MarkdownLab />
      <h3>Lo que hay debajo del texto</h3>
      <ul>
        <li>Barra de formato y atajos <kbd>Alt</kbd>: negrita, cursiva, encabezados, listas, enlaces y código.</li>
        <li>Vista previa con tablas, citas y bloques de código resaltados.</li>
        <li>Checkboxes que se marcan desde la previa, no solo en el texto.</li>
        <li>Imágenes arrastradas al editor y una tabla de contenidos generada de los encabezados.</li>
        <li>Plegado de código, búsqueda y «ir a línea» en notas largas.</li>
      </ul>
      <p>
        El markdown no se convierte en un documento aparte: es el archivo. Por eso se puede exportar y volver a leer
        en cualquier sitio. Los enlaces internos se explican en <Go id="enlaces">enlaces</Go>.
      </p>
    </>
  );
}

function FolderNote() {
  return (
    <>
      <p>
        Las carpetas se anidan sin límite. En la app se abren desde la barra lateral, se renombran y se arrastran
        notas o carpetas enteras de un sitio a otro. Aquí puedes abrir el árbol y filtrar la lista:
      </p>
      <FolderLab />
      <h3>Lo que cambia al abrir una carpeta</h3>
      <ul>
        <li>La lista enseña la carpeta y todo lo que cuelga de ella, no solo el primer nivel.</li>
        <li>El menú contextual de una nota permite moverla, cambiar su estado, duplicarla o mandarla a la papelera.</li>
        <li>La papelera conserva las notas hasta que las borras definitivamente.</li>
        <li>Las etiquetas son la otra forma de ordenar: una nota puede estar en una carpeta y en varias etiquetas.</li>
      </ul>
      <p>
        Aquí hay dos niveles de verdad: <code>organizar / etiquetas</code> y <code>conectar / buscar</code>. La app
        no pone un tope.
      </p>
    </>
  );
}

function TagNote() {
  return (
    <>
      <p>
        Una etiqueta no es una carpeta: no mueve la nota, la marca. La misma nota puede llevar <code>orden</code> y{' '}
        <code>estados</code>, y filtrarse por cualquiera de las dos. Añade una aquí y mira cómo aparecen los contadores
        en la barra lateral.
      </p>
      <TagLab />
      <p>
        Al pulsar una etiqueta, la lista se queda con las notas que la llevan. En la vista del grafo, las etiquetas
        filtran los nodos en lugar de la lista. Es la diferencia entre guardar algo y saber dónde está.
      </p>
    </>
  );
}

function StatusNote() {
  return (
    <>
      <p>
        Los estados no son obligatorios, pero cuando tienes cuarenta notas abiertas sirven para saber cuáles están
        vivas. Son cuatro, con su icono en la lista y su contador en la barra lateral.
      </p>
      <StatusLab />
      <div className="w-status-legend">
        {(['active', 'onhold', 'completed', 'dropped'] as const).map((status) => (
          <div key={status}>
            <img src={STATUS_META[status].icon} alt="" width={16} height={16} />
            <span>{STATUS_META[status].label}</span>
          </div>
        ))}
      </div>
      <p>
        La nota que estás leyendo está en pausa. Cámbiala y verás el icono de su fila cambiar, y el contador del
        estado moverse en la barra lateral.
      </p>
    </>
  );
}

function LinkNote() {
  return (
    <>
      <p>
        Para enlazar dos notas no hay que dibujar una flecha: escribes <code>{'[[Título de la otra]]'}</code> dentro
        del texto. La otra nota te devuelve el enlace en sus backlinks, y el grafo dibuja la arista.
      </p>
      <LinkLab />
      <h3>Tres sitios donde se ve el hilo</h3>
      <ul>
        <li>
          <strong>Backlinks</strong>: las notas que apuntan a esta. Se leen sin salir de la nota.
        </li>
        <li>
          <strong>Forward links</strong>: las notas a las que apunta esta, con su estado.
        </li>
        <li>
          <strong>Panel de nota enlazada</strong>: abres la nota de al lado sin perder el sitio donde estabas.
        </li>
      </ul>
      <p>
        nts no adivina de qué hablan dos notas. El enlace lo pones tú, y por eso el grafo significa algo. Puedes verlo
        en <Go id="grafo">el grafo</Go>.
      </p>
    </>
  );
}

function GraphNote() {
  return (
    <>
      <p>
        El grafo es el índice de lo que ya escribiste, no una cosa más que mantener. Cada nodo es una nota, cada
        arista un enlace, y las regiones se agrupan solas por lo que se enlaza. Arrastra para girarlo y pulsa un nodo
        para abrir su nota.
      </p>
      <Suspense fallback={<div className="w-brain-embed" />}>
        <BrainGraph compact />
      </Suspense>
      <p>
        En la app son tres vistas sobre el mismo grafo: <strong>3D</strong> con la forma del cerebro,{' '}
        <strong>cortex</strong> para leer las regiones y <strong>folders</strong> para ver las carpetas como bloques.
        Aquí se ve la idea: el color no es decoración, es de dónde viene la nota.
      </p>
    </>
  );
}

function SearchNote() {
  return (
    <>
      <p>
        La búsqueda mira título, cuerpo y etiquetas mientras escribes. En el escritorio la lista se queda con lo que
        coincide; aquí puedes probarlo con la misma caja:
      </p>
      <SearchLab />
      <h3>Dos búsquedas distintas</h3>
      <ul>
        <li>
          <strong>Notas</strong>: la caja de arriba, siempre a mano en la lista. Filtra por título, cuerpo y
          etiquetas.
        </li>
        <li>
          <strong>Carpetas</strong>: <kbd>Ctrl</kbd> + <kbd>F</kbd> abre una búsqueda aparte para saltar a una carpeta
          del árbol.
        </li>
      </ul>
      <p>
        No hay consultas que aprender: escribes «grafo» y aparece lo que tenga grafo. Si no aparece, es que no
        está.
      </p>
    </>
  );
}

function OfflineNote() {
  return (
    <>
      <p>
        nts funciona <strong>offline-first</strong>: guarda una copia por cuenta en tu equipo y una cola de
        operaciones. Abres, lees y escribes sin red; cuando vuelve, los cambios se envían solos. Apaga la red aquí y
        añade un par de cambios.
      </p>
      <OfflineLab />
      <h3>Cómo se comporta de verdad</h3>
      <ul>
        <li>La caché es por cuenta: dos cuentas en el mismo equipo no comparten datos.</li>
        <li>La cola es FIFO. Cada operación lleva una <code>Idempotency-Key</code> para no duplicarse al reintentar.</li>
        <li>
          Las notas creadas sin red usan IDs temporales; cuando el servidor confirma, se reescriben al ID real y las
          escrituras que dependían de ellas se actualizan.
        </li>
        <li>
          Los reintentos esperan con backoff (1,5 s → 60 s). Un <code>408</code>, <code>429</code> o <code>5xx</code>{' '}
          se reintenta; un <code>400</code> se queda retenido con su error visible.
        </li>
        <li>El estado de sincronización está en la interfaz, no escondido en un log.</li>
      </ul>
    </>
  );
}

function ExportNote() {
  return (
    <>
      <p>
        Tus notas no se quedan encerradas. Cada nota se puede sacar con sus metadatos y su contenido; el texto es
        markdown legible, y las imágenes viajan con él.
      </p>
      <ExportLab />
      <h3>Qué entra y qué sale</h3>
      <ul>
        <li>Exportar una nota a JSON, a Markdown con frontmatter, o a Markdown + imágenes en un ZIP.</li>
        <li>Exportar todo el contenido como un ZIP de Markdown.</li>
        <li>
          Importar <code>.json</code>, <code>.md</code>, <code>.txt</code> y <code>.zip</code>, con progreso por
          archivo.
        </li>
        <li>Los formatos ZIP y la exportación completa forman parte de la versión premium.</li>
      </ul>
      <p>
        Lo que sale se puede volver a abrir sin nts. Eso es lo que hace que «tus datos» signifique algo. Si quieres
        saber qué no hace la app, está en <Go id="no-hace">lo que nts no hace</Go>.
      </p>
    </>
  );
}

function DrawingNote() {
  return (
    <>
      <p>
        No todo se escribe. nts tiene notas de tipo dibujo con un lienzo propio: lápiz, borrador, zoom y tres fondos.
        Dibuja aquí con el ratón o el dedo.
      </p>
      <DrawLab />
      <p>
        Los trazos se guardan como datos, no como una captura de pantalla. La app usa{' '}
        <code>perfect-freehand</code> para que el trazo tenga presión y no parezca una línea de paint. Una nota de
        dibujo se abre en su propio lienzo, separada del editor de texto.
      </p>
    </>
  );
}

function ShortcutsNote() {
  return (
    <>
      <p>
        La app se lleva bien con el teclado. La paleta de comandos abre desde cualquier sitio; los atajos del editor
        no piden permiso. Aquí funcionan los dos primeros y <kbd>Esc</kbd>.
      </p>
      <ShortcutsLab />
      <p>
        En el escritorio, <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>N</kbd> deja la nota a pantalla completa sin
        paneles. <kbd>Ctrl</kbd> + <kbd>P</kbd> enseña la previa y <kbd>Ctrl</kbd> + <kbd>G</kbd> salta a una línea.
      </p>
    </>
  );
}

function HonestNote() {
  return (
    <>
      <p>
        Esta página existe para que sepas qué compras antes de descargar nada. nts es una app de escritorio con
        cuenta y servidor; no es un bloc de notas local disfrazado.
      </p>
      <div className="w-honest">
        <div>
          <span>No</span>
          <p>es una web oficial ni funciona en el navegador. Esta es una demostración interactiva, no el producto.</p>
        </div>
        <div>
          <span>No</span>
          <p>hay versión para iOS ni Android. Solo Windows y Linux.</p>
        </div>
        <div>
          <span>No</span>
          <p>hay colaboración en tiempo real ni notas compartidas.</p>
        </div>
        <div>
          <span>No</span>
          <p>hay IA que escriba por ti, resuma o adivine etiquetas. Las etiquetas y los enlaces los pones tú.</p>
        </div>
        <div>
          <span>No</span>
          <p>hay bloques arrastrables ni una base de datos de propiedades. El formato es markdown.</p>
        </div>
        <div>
          <span>Sí</span>
          <p>
            hace falta cuenta (email/contraseña o GitHub) y hay una suscripción que valida la API para las funciones
            premium.
          </p>
        </div>
      </div>
      <p>
        Si eso encaja, la descarga está en <a href={RELEASES} target="_blank" rel="noreferrer">las releases</a>. Si no,
        mejor saberlo ahora. El código está en <a href={REPO} target="_blank" rel="noreferrer">GitHub</a>.
      </p>
    </>
  );
}

const VIEWS: Record<string, () => ReactNode> = {
  bienvenida: Intro,
  escribir: MarkdownNote,
  carpetas: FolderNote,
  etiquetas: TagNote,
  estados: StatusNote,
  enlaces: LinkNote,
  grafo: GraphNote,
  buscar: SearchNote,
  offline: OfflineNote,
  exportar: ExportNote,
  dibujo: DrawingNote,
  atajos: ShortcutsNote,
  'no-hace': HonestNote,
};

function ScratchView() {
  const { current, updateScratch } = useNts();
  const content = current.content ?? '';
  const html = useMemo(
    () => marked.parse(content || '_Empieza a escribir a la izquierda. La previa aparece aquí._', { async: false, gfm: true, breaks: true }) as string,
    [content],
  );

  return (
    <div className="w-scratch">
      <p className="w-kicker">nota nueva · se guarda sola</p>
      <p className="w-scratch-lead">
        Esta nota es tuya: escribe markdown y comprueba lo que se siente al usar nts sin formularios. No se envía a
        ningún sitio y desaparece al recargar.
      </p>
      <div className="w-scratch-grid">
        <textarea
          className="w-scratch-input"
          value={content}
          placeholder={'# Un título\n\nEscribe algo. **Markdown** funciona.'}
          aria-label="Contenido de tu nota"
          onChange={(event) => updateScratch(current.id, { content: event.target.value })}
        />
        <div className="w-md w-scratch-preview" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      <p className="w-lab-hint">
        En la app esto se guarda como una nota de verdad, con carpeta, etiquetas y estado. Aquí puedes probar los
        mandos de arriba: fíjarla, etiquetarla o cambiarle el estado.
      </p>
    </div>
  );
}

export function NoteView({ id }: { id: string }) {
  const { current } = useNts();
  if (current.kind === 'scratch') return <ScratchView />;
  const View = VIEWS[id];
  if (!View) return null;
  return <View />;
}
