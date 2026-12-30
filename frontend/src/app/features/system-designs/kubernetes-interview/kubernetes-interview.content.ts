import { DesignContent } from '../../../shared/models';
import { KUBERNETES_INTERVIEW_META } from './kubernetes-interview.meta';

const content: DesignContent = {
  meta: KUBERNETES_INTERVIEW_META,
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          type: 'markdown',
          value:
            'Production-oriented Kubernetes scenario questions connect pod status, endpoints, and events to application behavior, networking, and lifecycle. These scenarios test whether you can connect what Kubernetes reports (pod status, endpoints, events) to what is actually happening with your application, its networking, and its lifecycle.',
        },
      ],
    },
    {
      id: 'interview-questions',
      title: 'Interview Questions and Answers',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          items: [
            {
              question:
                'A pod keeps restarting but its application logs show nothing. How do you debug it?',
              answer:
                "Start with `kubectl describe pod`. It shows the container's state, exit code, recent events, probe results, whether it was OOMKilled (killed for using too much memory), image or config errors, and whether the node itself is under resource pressure.\n\nNext, check logs from the previous, crashed container with `kubectl logs --previous` — the current one may not have logged anything yet. If the app is crashing before it even starts logging, look at the entrypoint/command, mounted config files and secrets, the security context, and the container runtime's own events.",
            },
            {
              question:
                'A Kubernetes rolling deployment causes intermittent request failures. What configuration do you review?',
              answer:
                'Review the entire traffic handoff, not just replica count. Validate that the **readiness probe** reflects real ability to serve and has an appropriate `startupProbe`, initial delay, thresholds, and port/path; a pod must not become ready before caches, migrations, routes, or sidecars are usable. Check RollingUpdate `maxUnavailable` (often 0 for strict availability), `maxSurge`, minimum replicas, capacity headroom, and rollout progress.\n\nOn termination, make readiness fail/drain first, run a `preStop` delay if the ingress/LB needs propagation time, handle `SIGTERM`, enable Spring graceful shutdown, and make `terminationGracePeriodSeconds` longer than maximum request/drain time. Check ingress/gateway keep-alive, connection draining/deregistration delay, service-mesh sidecar shutdown order, long-lived WebSockets, and endpoint propagation.\n\nOld and new versions overlap, so APIs, events, and database migrations must be backward compatible (expand/contract). Review PDB/topology spread, HPA behavior during rollout, resource requests causing pending pods, probe failures, EndpointSlice events, and per-version 5xx traces. Roll back on SLO regression—not merely when Kubernetes marks rollout complete.',
            },
            {
              question:
                'A pod is terminating. What happens to in-flight requests, and how do you shut down cleanly?',
              answer:
                "When a pod is deleted, Kubernetes marks it with a deletion timestamp, removes it from the Service's list of endpoints so no new traffic is routed to it, runs the `preStop` hook if one is defined, and then sends the SIGTERM signal.\n\nYour application should respond by failing its readiness check, stopping acceptance of new work, finishing (draining) requests or messages already in progress, and exiting before `terminationGracePeriodSeconds` runs out. If it doesn't exit in time, Kubernetes forcibly kills it with SIGKILL.",
            },
            {
              question:
                'Kubernetes says the service is healthy, but users receive 503 errors. Where do you start?',
              answer:
                "Trace the request path step by step: client → ingress/gateway → Service → EndpointSlice (the list of pod IPs behind a Service) → pod.\n\nCheck that the Service's selector and ports actually match the pods, that pods are marked ready in the EndpointSlice, that ingress routes and TLS certificates are correct, that network policies aren't silently blocking traffic, that sidecars are configured correctly, and that upstream timeouts aren't too short.\n\nKey distinction: a liveness probe only proves the process hasn't crashed — it says nothing about whether the app can serve traffic. Only the readiness probe proves that.",
            },
            {
              question:
                'One pod consistently receives 80% of traffic while the remaining pods are almost idle. Why?',
              answer:
                'First verify that all replicas are actually eligible: inspect Service selectors, readiness, EndpointSlices, zones, ports, and terminating endpoints. Then inspect the balancing unit. Kubernetes Services/ingresses often balance **connections**, not individual HTTP requests; a few long-lived HTTP/2, gRPC, WebSocket, or keep-alive connections can pin most requests to one pod. Session affinity, sticky cookies, consistent hashing on user/header, topology-aware routing, locality preferences, and uneven ingress/gateway endpoint views can produce the same skew.\n\nAlso check whether one pod is a leader, partition owner, scheduled-job runner, or serves a hot cached/sharded key—work may be uneven even if request count is not. Compare ingress and per-pod connection/request metrics, EndpointSlices from each gateway, source IP/headers, protocol, zone, and route. Test with many independent connections and with keep-alive disabled only as a diagnostic. Fix readiness/endpoints, remove unintended stickiness, tune upstream max requests/connection or use request-aware balancing, and preserve intentional affinity only when the state model requires it.',
            },
            {
              question:
                'One pod uses much more CPU than other replicas. How do you find the cause?',
              answer:
                "Start by comparing how requests are distributed across pods. Check whether that pod owns a specific partition or shard of work, runs scheduled jobs, is doing a cache warm-up, is stuck retrying something, or is hitting its CPU limit and being throttled.\n\nCapture a profile or thread dump from the busy pod, and line up its traces and logs by route or key against the other pods. That lets you confirm whether the extra load comes from uneven traffic, or because that pod is genuinely doing unique work the others aren't.",
            },
          ],
        },
      ],
    },
    {
      id: 'additional-interview-questions',
      title: 'Additional Interview Questions',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Foundations',
          items: [
            {
              question: 'What is Kubernetes and what problem does it solve?',
              answer:
                'Kubernetes is an orchestration platform for deploying and managing containerized workloads across machines. It continuously reconciles declared desired state with observed state, helping automate placement, recovery, scaling, and service discovery.',
            },
            {
              question: 'What is a Kubernetes cluster?',
              answer:
                'A cluster consists of a control plane and one or more worker nodes. The control plane coordinates the cluster, while nodes provide the compute resources on which workload Pods run.',
            },
            {
              question: 'What are the main control plane components?',
              answer:
                "The API server exposes the Kubernetes API; etcd stores cluster state; the scheduler selects nodes for unscheduled Pods; and controller managers run reconciliation loops. Cloud integrations may add a cloud controller manager for provider-specific resources. For example, after the API accepts a Deployment, controllers create a ReplicaSet and Pods. The scheduler binds each Pod to a node, and the node's kubelet asks its runtime to start the containers.",
            },
            {
              question: 'What runs on a worker node?',
              answer:
                'The kubelet manages Pods assigned to the node, and a container runtime runs their containers. A network implementation provides Pod connectivity; kube-proxy or an alternative implementation commonly handles Service traffic.',
            },
            {
              question: 'What is a Pod?',
              answer:
                'A Pod is the smallest deployable Kubernetes unit and contains one or more tightly coupled containers. Containers in a Pod share a network namespace and can share volumes, but Pods are generally replaceable rather than permanent machines. A proxy sidecar can forward traffic to the application at localhost:8080. Because they share the same IP and port space, the two processes cannot both bind the same address and port independently.',
            },
            {
              question: 'How is a container different from a Pod?',
              answer:
                'A container packages a process with its filesystem and runtime isolation. A Pod wraps one or more containers with shared networking, storage configuration, and scheduling as a single unit.',
            },
            {
              question: 'What is the Kubernetes reconciliation loop?',
              answer:
                'A controller repeatedly compares desired state from the API with observed state and takes actions to reduce the difference. For example, a workload controller can create a replacement Pod after one disappears. If a Deployment requests three replicas and one Pod is deleted, its ReplicaSet creates another Pod with a new identity. To reduce capacity permanently, change the desired replica count instead of deleting Pods.',
            },
            {
              question: 'What is the role of etcd?',
              answer:
                'etcd is the distributed key-value store used for Kubernetes cluster state. Its availability, backups, access controls, and recovery procedures are critical; application data stored in persistent volumes is not automatically included in an etcd backup.',
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Workloads',
          items: [
            {
              question: 'What is a Deployment?',
              answer:
                'A Deployment manages a declarative rollout of typically stateless Pods through ReplicaSets. It supports scaling, rolling updates, and rollback to a previous revision of the Pod template.',
            },
            {
              question: 'What is a ReplicaSet?',
              answer:
                'A ReplicaSet maintains a specified number of matching Pod replicas. Deployments normally create and manage ReplicaSets for you, so application teams usually update the Deployment rather than editing its ReplicaSets directly.',
            },
            {
              question: 'When would you use a StatefulSet instead of a Deployment?',
              answer:
                'A StatefulSet is useful when replicas need stable identities, predictable Pod names, or stable per-replica storage, as with some databases. It does not itself make an application clustered or guarantee data replication; the application and storage system must provide those behaviors. For example, a replacement database Pod named db-1 can reconnect to the claim previously used by db-1. That stable identity helps peers find it, but says nothing about whether its log is caught up.',
            },
            {
              question: 'What is a DaemonSet?',
              answer:
                'A DaemonSet ensures that a Pod runs on each eligible node, or on a selected subset. Common uses include node-level log collectors, monitoring agents, and networking components.',
            },
            {
              question: 'What are Jobs and CronJobs?',
              answer:
                'A Job runs one or more Pods to completion and can retry failures. A CronJob creates Jobs on a schedule; because scheduling can be delayed or duplicate Jobs can occur, scheduled work should be idempotent where possible. For a nightly import, concurrencyPolicy: Forbid skips a scheduled execution if the prior Job is still active. Use a unique business date in the destination too, so rerunning the import cannot double-count the day.',
            },
            {
              question: 'What is an init container?',
              answer:
                'An init container runs as part of Pod initialization before ordinary application containers start, and regular init containers run sequentially to completion. They can perform setup such as preparing files, but should not be used to hide a permanently unavailable dependency.',
            },
            {
              question: 'How do rolling updates and rollbacks work?',
              answer:
                'A Deployment creates a new ReplicaSet for the changed Pod template and shifts replicas to it step by step: it adds new Pods within `maxSurge` and removes old ones within `maxUnavailable` (both 25% by default), waiting for new Pods to become Ready before continuing. `kubectl rollout status` shows progress, and `kubectl rollout undo` scales a retained previous ReplicaSet back up (`revisionHistoryLimit`, 10 by default). With four replicas, `maxUnavailable: 0` and `maxSurge: 1` add a fifth Pod before removing an old one — which stalls if the cluster cannot schedule the extra Pod. Readiness probes are what make this safe: without them a broken version is rolled out everywhere. A rollback reverts only the Pod template, not database migrations or other external side effects.',
            },
            {
              question: 'What is a sidecar container?',
              answer:
                'A sidecar is a helper container that runs in the same Pod as the application — sharing its network and volumes — to add a capability such as proxying traffic, shipping logs, or reloading configuration. Declared as an ordinary container, a sidecar has no ordering guarantees: it may start after the application, and it can keep a Job from completing. Native sidecars fix this: an init container with `restartPolicy: Always` starts before the application containers, keeps running alongside them, and is stopped after them. The feature has been enabled by default since Kubernetes 1.29 and is stable from 1.33.',
            },
            {
              question: 'What is the difference between the RollingUpdate and Recreate strategies?',
              answer:
                '`RollingUpdate` (the Deployment default) replaces Pods gradually, so old and new versions serve traffic at the same time and capacity is maintained — which requires the two versions to be compatible with each other and with the database schema. `Recreate` terminates all old Pods before creating new ones: there is a period of downtime, but never two versions running together, which suits workloads that cannot tolerate mixed versions or that hold an exclusive resource such as a ReadWriteOnce volume. Blue-green and canary releases are not built-in strategies; they are implemented with multiple Deployments plus Service, Ingress, or mesh traffic shifting, or with a tool such as Argo Rollouts.',
            },
            {
              question: 'What are the Pod lifecycle phases?',
              answer:
                '`Pending`: accepted by the API but not yet running — unscheduled, pulling images, or running init containers. `Running`: bound to a node with at least one container running or starting. `Succeeded`: all containers exited successfully and will not restart (typical for Jobs). `Failed`: all containers have terminated and at least one failed. `Unknown`: the node cannot be reached. The phase is deliberately coarse. `kubectl get pods` shows more specific reasons such as `CrashLoopBackOff`, `ImagePullBackOff`, or `Terminating`, and the Pod conditions (`PodScheduled`, `Initialized`, `ContainersReady`, `Ready`) show how far startup progressed. A Pod can be `Running` and still not `Ready` to receive traffic.',
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Networking',
          items: [
            {
              question: 'What is a Kubernetes Service?',
              answer:
                'A Service provides a stable way to reach a logical set of endpoints, commonly Pods selected by labels. Its virtual address and DNS name decouple clients from individual Pod IPs, which can change as Pods are replaced. The Service port is what callers use; targetPort is where the workload listens. If DNS resolves but connections fail, inspect the matching EndpointSlices, Pod readiness and target port before blaming DNS.',
            },
            {
              question: 'How do ClusterIP, NodePort, and LoadBalancer Services differ?',
              answer:
                "`ClusterIP` (the default) gives the Service a virtual IP that is reachable only inside the cluster. `NodePort` builds on that by also opening the same port (30000–32767 by default) on every node, so traffic to any node's IP reaches the Service. `LoadBalancer` builds on NodePort by asking the cloud provider — or an on-premises implementation such as MetalLB — to provision an external load balancer that forwards to the Service. `ExternalName` is different: it returns a DNS CNAME for an external hostname and does no proxying. For HTTP workloads, one Ingress or Gateway in front of ClusterIP Services is usually preferable to a separate cloud load balancer per Service.",
            },
            {
              question: 'What is a headless Service?',
              answer:
                'A headless Service uses clusterIP: None and does not provide a virtual Service IP. DNS can return individual endpoint addresses instead, which is useful when clients need to discover specific replicas, such as StatefulSet members. For example, a database client may need to contact each member directly to discover the leader. A single load-balanced address would hide which member answered.',
            },
            {
              question: 'What is Ingress?',
              answer:
                'An Ingress declares HTTP and HTTPS routing rules — by host name and path — to Services, plus TLS termination. The resource does nothing by itself: an Ingress controller (NGINX, Traefik, HAProxy, a cloud load-balancer controller, and others) must be running to read it and configure an actual proxy, and `ingressClassName` selects which controller handles it. Features beyond the basic specification are exposed through controller-specific annotations, which hurts portability. The Ingress API is frozen: it remains supported but receives no new features, and Gateway API is its successor for richer routing and for protocols other than HTTP.',
            },
            {
              question: 'What is Gateway API?',
              answer:
                'Gateway API is a collection of Kubernetes APIs for configuring network gateways and routes with more expressive, role-oriented configuration. It requires a compatible controller and is distinct from the older Ingress API. A platform team can own a Gateway and its HTTPS listener, while an application team attaches an HTTPRoute that sends /orders to its Service. Listener policy controls which routes may attach.',
            },
            {
              question: 'How does DNS-based service discovery work?',
              answer:
                'Cluster DNS publishes names for Services, commonly service.namespace.svc.cluster.local when cluster.local is the configured domain. Pods can resolve those names instead of hard-coding addresses; search domains can allow shorter names within a namespace.',
            },
            {
              question: 'What is a NetworkPolicy?',
              answer:
                "A NetworkPolicy describes allowed ingress or egress for selected Pods, typically using Pod, namespace, IP, and port selectors. Policies have no effect unless the network implementation enforces them, and they are additive when multiple policies select a Pod. For a connection between Pods isolated in both directions, the source's egress and destination's ingress must both permit it. A default-deny egress policy can also block DNS unless explicitly allowed.",
            },
            {
              question: 'What does a CNI plugin do?',
              answer:
                'A Container Network Interface plugin configures container networking, including attaching Pods to a network. The chosen network implementation influences routing, policy enforcement, observability, and operational behavior.',
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Configuration & storage',
          items: [
            {
              question: 'What is a ConfigMap?',
              answer:
                'A ConfigMap stores non-confidential configuration separately from an image and can be consumed as environment variables or mounted files. Updates to mounted data can be propagated eventually, but environment variables do not change in an already running container. A process must reread a changed file to use the new value. A ConfigMap mounted via subPath does not receive automatic updates; for startup-only configuration, roll the Pods deliberately.',
            },
            {
              question: 'What is a Secret, and is it encrypted by default?',
              answer:
                'A Secret holds sensitive data such as passwords, tokens, and keys, separately from Pod specs and images. Its values are only base64-encoded, which is encoding rather than encryption, and by default Secrets are stored unencrypted in etcd. Anyone with etcd access, with RBAC permission to read Secrets, or with permission to create Pods in the namespace can obtain them. Harden this by enabling encryption at rest (ideally with a KMS provider), restricting RBAC on Secrets, preferring file mounts to environment variables, and keeping Secrets out of Git. Many teams go further and source secrets from an external manager (Vault or a cloud secret manager) through the External Secrets Operator or the Secrets Store CSI driver.',
            },
            {
              question: 'What are volumes, PersistentVolumes, and PersistentVolumeClaims?',
              answer:
                'A volume makes storage available to containers in a Pod. A PersistentVolume represents provisioned storage, while a PersistentVolumeClaim requests storage with particular properties; their lifecycle can extend beyond an individual Pod. An emptyDir survives a container restart inside the same Pod but is removed when the Pod is removed from its node. Use a claim for data that a replacement Pod must reopen.',
            },
            {
              question: 'What is a StorageClass?',
              answer:
                "A StorageClass describes how a supporting provisioner should create storage dynamically, including parameters such as backend and reclaim policy. A PVC can reference a class rather than requiring an administrator to create each volume manually. With zonal disks, WaitForFirstConsumer delays provisioning until the scheduler considers the Pod's placement constraints. This helps avoid creating a disk in a zone where the Pod cannot run.",
            },
            {
              question: 'What do ReadWriteOnce, ReadOnlyMany, and ReadWriteMany mean?',
              answer:
                'These are volume access modes describing supported attachment or mount patterns: read-write on one node, read-only on many nodes, or read-write on many nodes. ReadWriteOnce is not necessarily restricted to one Pod; actual behavior depends on the storage driver. If two writer Pods could land on the same node, ReadWriteOnce alone does not exclude one. For a single-Pod mount, consider ReadWriteOncePod with a compatible CSI driver.',
            },
            {
              question: 'What happens to a PersistentVolume when its claim is deleted?',
              answer:
                'The reclaim policy controls what happens after release: Retain preserves the volume for manual handling, while Delete can remove the backing storage through the provisioner. Verify the actual StorageClass and PersistentVolume settings before deleting claims.',
            },
            {
              question: 'What is the difference between a namespace and a label?',
              answer:
                'A namespace scopes names and helps organize many Kubernetes resources; labels are key-value metadata used to group and select objects. Namespaces are not a complete security boundary without additional controls such as RBAC and network policies.',
            },
            {
              question: 'What are ResourceQuota and LimitRange?',
              answer:
                'Both are namespace-level guardrails for multi-tenant clusters. A ResourceQuota caps aggregate consumption in a namespace — total CPU and memory requests and limits, and the number of Pods, PVCs, Services, and other objects. Once a quota covers CPU or memory, Pods that do not declare the corresponding requests or limits are rejected. A LimitRange works per object: it sets default requests and limits for containers that omit them and enforces minimum and maximum sizes. Used together, the LimitRange supplies defaults so that Pods pass the quota check, and the quota stops any one team from exhausting the cluster.',
            },
            {
              question: 'What is the difference between labels and annotations?',
              answer:
                'Both are key-value metadata on objects. Labels identify and select: Services, Deployments, NetworkPolicies, and `kubectl -l` queries use label selectors, so label values are short and restricted in format. Annotations hold non-identifying information consumed by tools and controllers — build or commit IDs, Ingress controller settings, scrape hints, change notes — and can contain larger, arbitrary strings, but cannot be used in selectors. A practical rule: if something needs to select objects by it, make it a label; otherwise use an annotation.',
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Scheduling & scaling',
          items: [
            {
              question: 'How does the scheduler choose a node for a Pod?',
              answer:
                "The scheduler filters out nodes that cannot satisfy the Pod's constraints and resource requests, then scores the remaining candidates and selects one. The kubelet on that node subsequently attempts to start the Pod. A node showing low current CPU use can still reject a Pod if existing requests leave too little allocatable CPU. Compare requested capacity with allocatable capacity, not just a utilization graph.",
            },
            {
              question: 'What are resource requests and limits?',
              answer:
                'Requests inform scheduling and represent the resources reserved for placement; limits constrain runtime consumption. CPU limits can cause throttling, while exceeding a memory limit can result in an out-of-memory termination; details depend on the runtime and node configuration. A request of 250m means one quarter of a CPU for scheduling. A process can use more when capacity and limits allow. Memory pressure, unlike CPU contention, cannot be resolved by simply slowing the process down.',
            },
            {
              question: 'What is the Horizontal Pod Autoscaler (HPA)?',
              answer:
                "The HPA adjusts a workload's replica count based on observed metrics such as CPU utilization or supported custom metrics. It needs a functioning metrics source, and CPU utilization targets require relevant container resource requests. A simplified calculation is ceil(current replicas × observed metric / target). Four replicas averaging 75% CPU utilization against a 50% target suggest six, before tolerance, missing metrics and scaling policies.",
            },
            {
              question: 'How do HPA and cluster autoscaling differ?',
              answer:
                'HPA changes the number of workload replicas, whereas a cluster autoscaler or node-provisioning system adjusts node capacity when Pods cannot be scheduled or capacity can be removed. They can complement each other but solve different bottlenecks.',
            },
            {
              question: 'What are node selectors and node affinity?',
              answer:
                'A node selector restricts placement using exact node-label matches. Node affinity supports more expressive required and preferred rules, allowing the scheduler to enforce constraints or favor certain nodes.',
            },
            {
              question: 'What are taints and tolerations?',
              answer:
                'A taint on a node repels Pods that lack a matching toleration, according to its effect. A toleration permits placement on that node but does not by itself require the scheduler to place the Pod there. NoSchedule blocks new placements that lack a toleration, whereas NoExecute can also evict existing Pods. To reserve GPU nodes for a workload, pair the toleration with required node affinity for the GPU label.',
            },
            {
              question: 'What are Pod affinity and anti-affinity?',
              answer:
                'These scheduling rules place Pods near or away from other Pods based on labels and topology domains. Anti-affinity can spread replicas across nodes or zones, but overly strict required rules can leave Pods unschedulable.',
            },
            {
              question: 'What are topology spread constraints?',
              answer:
                'Topology spread constraints guide how matching Pods are distributed across domains such as nodes or zones. They can limit imbalance to improve availability, while the chosen whenUnsatisfiable policy determines whether the rule is enforced or preferred. With three zones and maxSkew: 1, a distribution of 2, 2, 1 is balanced. If capacity exists only in the first zone, DoNotSchedule can delay the next Pod rather than worsen that imbalance.',
            },
            {
              question: 'What are QoS classes, and how do they affect eviction?',
              answer:
                "Kubernetes assigns each Pod a Quality of Service class from its requests and limits. `Guaranteed`: every container has CPU and memory requests equal to its limits. `Burstable`: at least one container has a request or limit, but the Pod does not meet the Guaranteed criteria. `BestEffort`: no requests or limits at all. When a node runs short of memory, the kubelet evicts BestEffort Pods first, then Burstable Pods that are using more than they requested, and Guaranteed Pods last; the kernel's out-of-memory killer is biased the same way. Setting realistic memory requests — and limits equal to requests for critical workloads — is therefore what protects a Pod under node pressure.",
            },
            {
              question: 'What is the Vertical Pod Autoscaler, and how does it differ from the HPA?',
              answer:
                'The HPA changes how many replicas run; the Vertical Pod Autoscaler (VPA) changes how much CPU and memory each Pod requests, based on observed usage. VPA can run in recommendation-only mode or apply its recommendations — traditionally by evicting and recreating Pods, with in-place resizing available on newer clusters. It suits workloads that cannot easily scale out, and right-sizing requests in general. Do not let the HPA and VPA act on the same metric (for example CPU), or they will work against each other; a common combination is the HPA on CPU or a custom metric with VPA in recommendation mode. VPA is an add-on, not part of core Kubernetes.',
            },
            {
              question: 'What are PriorityClasses and preemption?',
              answer:
                'A PriorityClass assigns an integer priority to Pods. When a high-priority Pod cannot be scheduled, the scheduler may preempt — evict — lower-priority Pods on a node to make room; it respects their graceful termination but honors PodDisruptionBudgets only on a best-effort basis. Priority also influences the order of the scheduling queue and of kubelet evictions under node pressure. Use a small number of classes (for example system, critical, default, and batch), and set `preemptionPolicy: Never` for workloads that should move ahead in the queue without evicting others. Giving everything a high priority defeats the purpose.',
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Reliability',
          items: [
            {
              question: 'What is a PodDisruptionBudget?',
              answer:
                "A PodDisruptionBudget limits certain voluntary disruptions, such as evictions during node maintenance, by specifying available or unavailable replicas. It does not prevent involuntary failures and does not itself control a Deployment's rolling-update strategy. With three healthy replicas and minAvailable: 2, one voluntary eviction can proceed. Another normally waits for a replacement to become ready; if the replacement is unschedulable, a drain may block.",
            },
            {
              question: 'What does CrashLoopBackOff mean?',
              answer:
                "It indicates that a container repeatedly terminates and Kubernetes is delaying subsequent restart attempts. Inspect the previous container's logs, exit code, events, probes, and resource limits to identify the underlying cause. Use kubectl logs POD -c CONTAINER --previous to see the failed run rather than the new process. Compare the last termination reason in kubectl describe pod POD with probe events to distinguish application exits from restarts initiated by the kubelet.",
            },
            {
              question: 'What does ImagePullBackOff mean?',
              answer:
                "The kubelet could not pull an image and is retrying with backoff. Check the image name and tag, registry reachability, image pull credentials, and the Pod's events for the specific failure.",
            },
            {
              question: 'What happens when a node fails?',
              answer:
                'The node controller marks a node `NotReady` or `Unknown` after it misses heartbeats for roughly 40–50 seconds and taints it as unreachable. Pods tolerate that taint for 300 seconds by default, so replacement Pods for a Deployment are typically created about five to six minutes after the failure, unless the tolerations are shortened. Endpoints are updated sooner, so Services stop routing to the lost Pods before replacements exist. StatefulSet Pods are not replaced automatically while the node is merely unreachable, because the old Pod might still be running, and a volume attached to the dead node can block rescheduling until it is detached. A single-writer workload needs fencing before a replacement may safely write.',
            },
            {
              question: 'How does graceful Pod termination work?',
              answer:
                'Deleting a Pod sets a deletion timestamp and starts two things in parallel: the Pod is removed from Service endpoints, so that load balancers stop sending new traffic, and the kubelet runs any `preStop` hook and then sends `SIGTERM` to the containers. After `terminationGracePeriodSeconds` (30 by default, counted from the start and including `preStop` time), any remaining process receives `SIGKILL`. Because endpoint removal propagates asynchronously, a Pod can still receive new requests for a short time after `SIGTERM`; a brief `preStop` sleep, or continuing to serve while draining, covers that gap. The application should stop accepting new work, finish in-flight requests, and exit before the deadline.',
            },
          ],
        },
        {
          type: 'interviewQa',
          variant: 'sketch',
          title: 'Security & operations',
          items: [
            {
              question: 'What is RBAC in Kubernetes?',
              answer:
                "Role-Based Access Control authorizes API actions using Roles or ClusterRoles bound to users, groups, or ServiceAccounts. A Role is namespace-scoped, while a ClusterRole can express cluster-wide permissions or be bound within a namespace. A RoleBinding can reference a reusable ClusterRole but grant its namespaced permissions only in the binding's namespace. A ClusterRoleBinding grants the applicable permissions across the cluster.",
            },
            {
              question: 'What is a ServiceAccount?',
              answer:
                'A ServiceAccount provides an identity for processes running in Pods to authenticate to the Kubernetes API or integrated services. Give it only the necessary permissions, and disable automatic token mounting when the workload does not need a token.',
            },
            {
              question: 'What is a securityContext?',
              answer:
                'A securityContext sets security-related options for Pods or containers, such as running as a non-root user, dropping Linux capabilities, or using a read-only root filesystem. Effective isolation also depends on the runtime, node, and admission policies.',
            },
            {
              question: 'What are Pod Security Standards?',
              answer:
                'Pod Security Standards define three policy levels: `Privileged` (unrestricted), `Baseline` (blocks known privilege escalations such as host namespaces and privileged containers), and `Restricted` (hardened best practice: non-root, no privilege escalation, dropped capabilities, seccomp). The built-in Pod Security Admission controller applies a level per namespace through labels, in `enforce`, `audit`, or `warn` mode, so a team can warn on `restricted` while enforcing `baseline`. It replaced PodSecurityPolicy, which was removed in Kubernetes 1.25. For rules beyond these fixed profiles, use ValidatingAdmissionPolicy or a policy engine such as Kyverno or OPA Gatekeeper.',
            },
            {
              question: 'How do you investigate a Pending Pod?',
              answer:
                "Inspect the Pod's events with kubectl describe and check whether it has been scheduled. Common causes include insufficient requested resources, incompatible affinity or taints, unavailable persistent volumes, and quota constraints; events identify the relevant cause.",
            },
            {
              question: 'What are CustomResourceDefinitions and operators?',
              answer:
                'A CustomResourceDefinition extends the Kubernetes API with a new resource type. An operator is a controller that watches such resources and applies domain-specific operational logic, for example managing a database lifecycle. For example, a Database resource could declare three replicas in spec. The controller reconciles that request and reports ready replicas in status. Installing the CRD alone adds the API, not the behavior.',
            },
            {
              question: 'What are admission controllers and admission webhooks?',
              answer:
                "After a request to the API server is authenticated and authorized, admission controllers intercept it before the object is persisted. Mutating admission runs first and can change the object, for example injecting a sidecar or setting defaults. Validating admission runs afterward and can reject it, enforcing policy such as 'no privileged containers' or 'images only from our registry'. Besides the built-in controllers (ResourceQuota, LimitRanger, PodSecurity, and others), a cluster can register webhooks that call external services, which is how Kyverno, OPA Gatekeeper, and service-mesh injectors work; ValidatingAdmissionPolicy offers in-process validation with CEL expressions. A webhook sits on the write path of the API, so its availability, timeout, and `failurePolicy` need care.",
            },
            {
              question: 'What are finalizers and owner references?',
              answer:
                "An owner reference links a dependent object to its owner (Pod → ReplicaSet → Deployment). When the owner is deleted, the garbage collector deletes the dependents — in the background by default, before the owner with foreground deletion, or not at all with `--cascade=orphan`. A finalizer is a key in `metadata.finalizers` that blocks deletion: deleting the object only sets `deletionTimestamp`, and the object remains until the responsible controller finishes its cleanup (for example releasing a cloud load balancer or volume) and removes the finalizer. A resource or namespace stuck in `Terminating` usually means a finalizer's controller is missing or failing. Fix the controller rather than force-removing the finalizer, which can orphan external resources.",
            },
            {
              question: 'How do you debug a running Pod that has no shell or tools?',
              answer:
                "Minimal and distroless images often lack a shell, so `kubectl exec` is not enough. `kubectl debug -it POD --image=busybox --target=CONTAINER` adds an ephemeral container to the running Pod. It shares the Pod's network namespace and, with `--target`, the process namespace of the chosen container, so you can inspect processes, sockets, and files without restarting anything. `kubectl debug POD --copy-to=NAME` creates a modified copy of the Pod (with a different image or command) for crash-looping workloads, and `kubectl debug node/NODE` starts a privileged Pod on a node for host-level investigation. Start with the cheaper signals first: `kubectl describe`, events, `kubectl logs --previous`, and metrics.",
            },
            {
              question: 'How do Helm and Kustomize differ?',
              answer:
                'Both manage sets of Kubernetes manifests. Helm is a package manager: a chart contains templated manifests plus default values, and `helm install` or `helm upgrade` renders them and tracks each deployment as a versioned release that can be rolled back — convenient for distributing third-party software and for applications with many parameters. Kustomize is template-free: it starts from plain YAML bases and applies overlays and patches per environment, and it is built into `kubectl apply -k`. Helm offers packaging, dependency management, and lifecycle hooks at the cost of templating complexity; Kustomize keeps manifests readable but has no concept of a release. They are often combined, and GitOps tools such as Argo CD and Flux support both.',
            },
          ],
        },
      ],
    },
  ],
};

export default content;
