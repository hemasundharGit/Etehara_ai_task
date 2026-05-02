import { Plus, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { getApiError } from '../api/client';
import { projectApi } from '../api/services';
import { StatusBadge } from '../components/Badges.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Modal from '../components/Modal.jsx';
import PageHeader from '../components/PageHeader.jsx';
import ProjectForm from '../components/ProjectForm.jsx';
import Spinner from '../components/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const Projects = () => {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await projectApi.list();
      setProjects(data.projects);
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createProject = async (payload) => {
    setCreating(true);
    try {
      const { data } = await projectApi.create(payload);
      setProjects((current) => [data.project, ...current]);
      setModalOpen(false);
      toast.success('Project created.');
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Projects"
        subtitle="Track active workspaces, members, and delivery status."
        action={
          isAdmin && (
            <button className="btn-primary" onClick={() => setModalOpen(true)}>
              <Plus size={16} />
              New Project
            </button>
          )
        }
      />

      {loading ? (
        <Spinner label="Loading projects" />
      ) : projects.length ? (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Link key={project.id} to={`/projects/${project.id}`} className="rounded-lg border border-stone-200 bg-white p-5 transition hover:border-teal-300 hover:shadow-soft">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold text-stone-950">{project.name}</h2>
                  <p className="mt-2 line-clamp-3 min-h-14 text-sm text-stone-600">{project.description || 'No description added.'}</p>
                </div>
                <StatusBadge value={project.status} />
              </div>
              <div className="mt-5 flex items-center justify-between text-sm text-stone-500">
                <span className="flex items-center gap-2">
                  <Users size={16} />
                  {project.members?.length || 0} members
                </span>
                <span>Owner: {project.owner?.name || 'Unknown'}</span>
              </div>
            </Link>
          ))}
        </section>
      ) : (
        <EmptyState title="No projects available" body={isAdmin ? 'Create the first project to organize the workspace.' : 'Ask an admin to add you to a project.'} />
      )}

      {modalOpen && (
        <Modal title="New Project" onClose={() => setModalOpen(false)}>
          <ProjectForm onSubmit={createProject} loading={creating} />
        </Modal>
      )}
    </>
  );
};

export default Projects;
