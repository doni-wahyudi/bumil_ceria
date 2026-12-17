import { useApp } from '../context/AppContext';
import './RoleToggle.css';

function RoleToggle() {
  const { role, setRole } = useApp();
  const baseUrl = import.meta.env.BASE_URL;

  return (
    <div className="role-toggle" id="role-toggle" role="group" aria-label="Pilih mode tampilan orang tua">
      <button
        type="button"
        className={`role-toggle__btn ${role === 'mama' ? 'role-toggle__btn--active role-toggle__btn--mama' : ''}`}
        onClick={() => setRole('mama')}
        aria-pressed={role === 'mama'}
      >
        <img
          src={`${baseUrl}illustrations/role-mama.jpg`}
          alt=""
          width={22}
          height={22}
          className="role-toggle__avatar"
        />
        <span>Mama</span>
      </button>
      <button
        type="button"
        className={`role-toggle__btn ${role === 'papa' ? 'role-toggle__btn--active role-toggle__btn--papa' : ''}`}
        onClick={() => setRole('papa')}
        aria-pressed={role === 'papa'}
      >
        <img
          src={`${baseUrl}illustrations/role-papa.jpg`}
          alt=""
          width={22}
          height={22}
          className="role-toggle__avatar"
        />
        <span>Papa</span>
      </button>
    </div>
  );
}

export default RoleToggle;
