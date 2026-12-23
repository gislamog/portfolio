import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { TagPill } from '../components/technologyIcons';
import type { Project } from '../data/projects';
import { DoReMeadowMotion } from './DoReMeadowMotion';
import { usePanelActive } from './MotionStage';
import './DoReMeadowPanel.css';

const art = `${import.meta.env.BASE_URL}images/projects/doremeadow/storybook/`;

// A cloud edge of half circles along the bottom of a band, the way DoReMeadow's sections end.
function scallops(base: number, radius: number, shift = 0) {
  let path = `M0 0H1200V${base}`;
  for (let x = 1200 + shift; x > 0; x -= radius * 2) path += `A${radius} ${radius} 0 0 1 ${x - radius * 2} ${base}`;
  return `${path}V0Z`;
}

const pines = [[96, 92], [128, 100], [520, 132], [548, 126], [866, 88], [1150, 84]];
const stars = [[150, 70], [310, 40], [470, 88], [640, 52], [760, 96], [930, 38], [1010, 110], [1120, 150]];

// The meadow at dusk, cut from paper: cloud bands on top, three rows of hills below.
function DuskScene() {
  return (
    <div className="meadow-dusk" aria-hidden="true">
      <svg className="meadow-dusk__layer meadow-dusk__sky" viewBox="0 0 1200 240" preserveAspectRatio="xMidYMin slice">
        {stars.map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 1.6 : 2.4} />)}
        <circle className="meadow-dusk__moon" cx="1110" cy="96" r="17" />
      </svg>
      <svg className="meadow-dusk__layer meadow-dusk__clouds meadow-dusk__clouds--back" viewBox="0 0 1200 60" preserveAspectRatio="xMidYMin slice">
        <path d={scallops(30, 24, 12)} />
      </svg>
      <svg className="meadow-dusk__layer meadow-dusk__clouds meadow-dusk__clouds--front" viewBox="0 0 1200 60" preserveAspectRatio="xMidYMin slice">
        <path d={scallops(16, 17)} />
      </svg>
      <svg className="meadow-dusk__layer meadow-dusk__hill meadow-dusk__hill--far" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice">
        <path d="M0 112C150 58 300 66 430 102S650 150 790 100 1040 40 1200 84V220H0Z" />
        {pines.map(([x, y]) => <path key={x} className="meadow-dusk__pine" d={`M${x} ${y - 34}L${x - 11} ${y}H${x + 11}Z`} />)}
      </svg>
      <svg className="meadow-dusk__layer meadow-dusk__hill meadow-dusk__hill--mid" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice">
        <path d="M0 158C120 122 270 116 390 144S610 186 770 152 1010 108 1200 138V220H0Z" />
      </svg>
      <svg className="meadow-dusk__layer meadow-dusk__hill meadow-dusk__hill--near" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice">
        <path d="M0 196C160 172 310 174 470 190S770 206 910 186 1110 170 1200 182V220H0Z" />
      </svg>
    </div>
  );
}

export function DoReMeadowPanel({ project }: { project: Project }) {
  const [active, panel] = usePanelActive();
  return (
    <article {...panel} className="meadow-feature" id={project.id} tabIndex={-1} aria-labelledby="doremeadow-title">
      <DuskScene />
      <DoReMeadowMotion project={project} active={active} />
      {/* The garden grows in front of the walkthrough, so the scene reads in layers: sky, hills, screen, plants. */}
      <div className="meadow-feature__garden" aria-hidden="true">
        <img className="meadow-feature__flowers meadow-feature__flowers--left" src={art + 'flowers-left.webp'} alt="" />
        <img className="meadow-feature__sprig" src={art + 'leaves.webp'} alt="" />
        <img className="meadow-feature__flowers meadow-feature__flowers--right" src={art + 'flowers-right.webp'} alt="" />
      </div>
      <div className="meadow-feature__copy">
        <p className="meadow-feature__label">Personal project</p>
        <h2 id="doremeadow-title"><img src={project.logo} alt={project.title} width="862" height="180" /></h2>
        <p className="meadow-feature__intro">A free piano school for ages 4 to 10. Children learn their first notes by ear, play songs that wait for the right key, and practise through five musical mini games.</p>
        <ul className="projects-tags" aria-label="Technologies and topics">
          {project.tags.map(tag => <TagPill key={tag} tag={tag} />)}
        </ul>
        <div className="meadow-feature__actions">
          <a className="paper-button paper-button--primary" href={project.liveUrl}>Visit DoReMeadow <FiArrowRight aria-hidden="true" /></a>
          <Link className="paper-button" to={`/projects/${project.id}`}>View details <FiArrowRight aria-hidden="true" /></Link>
        </div>
      </div>
    </article>
  );
}
