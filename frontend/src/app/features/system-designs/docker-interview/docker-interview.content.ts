import { DesignContent } from '../../../shared/models';
import { DOCKER_INTERVIEW_META } from './docker-interview.meta';

const content: DesignContent = {
  meta: DOCKER_INTERVIEW_META,
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          type: 'markdown',
          value:
            'Docker interviews test whether you can ship a process, not whether you memorized CLI flags. Cover the image/container split, layer caching, networking, persistence, and the security defaults that production clusters actually enforce.',
        },
        {
          type: 'mermaid',
          caption: 'From source to a running container.',
          definition: `flowchart LR
  Src[SourceAndDockerfile] --> Build[dockerBuild]
  Build --> Image[ImmutableImage]
  Image --> Registry[Registry]
  Registry --> Runtime[ContainerRuntime]
  Runtime --> Proc[IsolatedProcess]`,
        },
      ],
    },
    {
      id: 'images-and-containers',
      title: 'Images and Containers',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          items: [
            {
              question: 'Image vs container?',
              answer:
                'An **image** is an immutable filesystem snapshot plus metadata (entrypoint, env, exposed ports). A **container** is a running instance of an image with its own writable layer, namespaces, and cgroups. You can start many containers from one image. Persist data outside the writable layer.',
            },
            {
              question: 'How do image layers and build cache work?',
              answer:
                'Each Dockerfile instruction can create a layer. Docker reuses a layer when the instruction and its inputs have not changed. Copy dependency manifests and install packages **before** copying application source so code edits do not invalidate `npm ci` or `pip install`. A `.dockerignore` keeps context small and secrets out of the image.',
            },
            {
              question: 'Why use a multi-stage build?',
              answer:
                'A **multi-stage** Dockerfile compiles in a heavy builder image, then copies only the artifact into a slim runtime image. The final image has no compiler, test fixtures, or source maps you did not intend to ship. That reduces attack surface and pull time.',
            },
            {
              question: 'CMD vs ENTRYPOINT?',
              answer:
                '**ENTRYPOINT** is the executable. **CMD** supplies default arguments. `docker run image --flag` replaces CMD and keeps ENTRYPOINT. Use exec form (`["node", "server.js"]`) so the process receives signals as PID 1. Shell form swallows SIGTERM unless you wrap it.',
            },
          ],
        },
      ],
    },
    {
      id: 'runtime-and-ops',
      title: 'Runtime, Networking, and Data',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          items: [
            {
              question: 'Volume vs bind mount vs tmpfs?',
              answer:
                'A **named volume** is managed by Docker and is the usual choice for database data. A **bind mount** maps a host path, which is useful for local source code and dangerous in production if it exposes host files. **tmpfs** lives in memory for scratch data. Containers are ephemeral; anything that must survive a restart belongs in a volume or external store.',
            },
            {
              question: 'How does container networking work on a single host?',
              answer:
                'The default **bridge** network gives each container a private IP. Containers on the same user-defined bridge resolve each other by name. Publishing `-p 8080:80` maps a host port to the container. `host` network shares the host stack. Overlay networks extend this across Swarm/Kubernetes nodes.',
            },
            {
              question: 'What should a health check verify?',
              answer:
                'A health check should prove the process can do useful work: HTTP 200 from `/healthz` that checks the event loop, not just that PID 1 exists. Distinguish liveness (restart if wedged) from readiness (remove from load balancing until caches warm). Do not make health checks depend on every downstream service or a single outage will cascade.',
            },
            {
              question: 'How do you stop a container gracefully?',
              answer:
                'Docker sends **SIGTERM** to PID 1, waits, then SIGKILL. The app must trap SIGTERM, stop accepting new work, drain in-flight requests, and exit. If the app runs under a shell as PID 1, the signal never reaches Node/Java. Use exec form and a proper init or the language runtime as PID 1.',
            },
          ],
        },
      ],
    },
    {
      id: 'security',
      title: 'Security and Production Practice',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          items: [
            {
              question: 'How do you run a container as non-root?',
              answer:
                'Create a user in the image, `USER` that account, and bind only to ports above 1024 or use capabilities sparingly. Drop Linux capabilities, set a read-only root filesystem, and mount writable volumes only where needed. Scan images for CVEs and pin base image digests.',
            },
            {
              question: 'Where should secrets live?',
              answer:
                'Never bake secrets into image layers or Dockerfile `ENV`. Pass them at runtime through the orchestrator secret store, a mounted file, or a short-lived token. Build-time secrets should use BuildKit secret mounts so they do not remain in history.',
            },
            {
              question: 'Docker vs Kubernetes?',
              answer:
                'Docker builds and runs containers. **Kubernetes** schedules containers across a cluster: desired replicas, rolling updates, service discovery, and self-healing. Interviews often expect you to say that Kubernetes consumes OCI images; Docker Compose is for local multi-container apps, not production orchestration at scale.',
            },
          ],
        },
      ],
    },
  ],
};

export default content;
