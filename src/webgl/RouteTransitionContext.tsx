import {
  AnchorHTMLAttributes,
  createContext,
  MouseEvent,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { LinkProps, NavLinkProps, useLocation, useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import gsap from 'gsap';
import { createRouteCurtainMaterial } from './shaders';
import { detectWebGLCapabilities, prefersReducedMotion } from './webglUtils';
import { useLenisScroll } from '../motion/LenisGsapProvider';

interface RouteTransitionContextValue {
  isTransitioning: boolean;
  navigateWithTransition: (to: string) => void;
}

const RouteTransitionContext = createContext<RouteTransitionContextValue>({
  isTransitioning: false,
  navigateWithTransition: () => {},
});

export function useRouteTransition() {
  return useContext(RouteTransitionContext);
}

export function RouteTransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { scrollToTop } = useLenisScroll();

  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const curtainMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);

  const [isTransitioning, setIsTransitioning] = useState(false);

  // Mount persistent WebGL liquid route-transition curtain above all routes
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const caps = detectWebGLCapabilities();
    if (!caps.supported) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(caps.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-hidden', 'true');

    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = createRouteCurtainMaterial();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const resize = () => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      renderer.setSize(w, h, false);
      mat.uniforms.uResolution.value.set(w, h);
    };
    resize();
    window.addEventListener('resize', resize);

    rendererRef.current = renderer;
    sceneRef.current = scene;
    cameraRef.current = camera;
    curtainMatRef.current = mat;

    return () => {
      activeTlRef.current?.kill();
      window.removeEventListener('resize', resize);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      curtainMatRef.current = null;
    };
  }, []);

  const renderCurtainOnce = useCallback((elapsed: number) => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const mat = curtainMatRef.current;
    if (!renderer || !scene || !camera || !mat) return;
    mat.uniforms.uTime.value = elapsed;
    renderer.render(scene, camera);
  }, []);

  const navigateWithTransition = useCallback(
    (to: string) => {
      const currentFull = `${location.pathname}${location.search}${location.hash}`;
      if (to === currentFull) {
        scrollToTop(false);
        return;
      }

      const mat = curtainMatRef.current;
      if (prefersReducedMotion() || !mat || !rendererRef.current) {
        navigate(to);
        scrollToTop(true);
        return;
      }

      activeTlRef.current?.kill();
      setIsTransitioning(true);

      const proxy = { progress: 0 };
      const startTime = performance.now();

      const tl = gsap.timeline({
        onUpdate: () => {
          mat.uniforms.uProgress.value = proxy.progress;
          renderCurtainOnce((performance.now() - startTime) * 0.001);
        },
        onComplete: () => {
          mat.uniforms.uProgress.value = 0;
          renderCurtainOnce(0);
          setIsTransitioning(false);
        },
      });

      tl.to(proxy, {
        progress: 0.52,
        duration: 0.34,
        ease: 'power2.inOut',
        onComplete: () => {
          navigate(to);
          scrollToTop(true);
        },
      }).to(proxy, {
        progress: 1,
        duration: 0.42,
        ease: 'power2.out',
      });

      activeTlRef.current = tl;
    },
    [location.hash, location.pathname, location.search, navigate, renderCurtainOnce, scrollToTop]
  );

  return (
    <RouteTransitionContext.Provider value={{ isTransitioning, navigateWithTransition }}>
      {children}
      <div
        ref={canvasHostRef}
        data-testid="ariva-route-curtain"
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[70] transition-opacity duration-150 ${
          isTransitioning ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </RouteTransitionContext.Provider>
  );
}

interface TransitionLinkProps extends Omit<LinkProps, 'to'> {
  to: string;
}

export function TransitionLink({ to, onClick, children, ...rest }: TransitionLinkProps) {
  const { navigateWithTransition } = useRouteTransition();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    e.preventDefault();
    navigateWithTransition(to);
  };

  return (
    <a href={to} onClick={handleClick} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
      {children}
    </a>
  );
}

interface TransitionNavLinkProps extends Omit<NavLinkProps, 'to' | 'className' | 'children'> {
  to: string;
  end?: boolean;
  className?: string | ((props: { isActive: boolean }) => string);
  children: ReactNode | ((props: { isActive: boolean }) => ReactNode);
}

export function TransitionNavLink({
  to,
  end = false,
  className,
  children,
  onClick,
  ...rest
}: TransitionNavLinkProps) {
  const location = useLocation();
  const { navigateWithTransition } = useRouteTransition();

  const targetPath = to.split('?')[0].split('#')[0];
  const isActive = end
    ? location.pathname === targetPath
    : location.pathname === targetPath ||
      (targetPath !== '/' && location.pathname.startsWith(`${targetPath}/`));

  const resolvedClass = typeof className === 'function' ? className({ isActive }) : className;
  const resolvedChildren = typeof children === 'function' ? children({ isActive }) : children;

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    e.preventDefault();
    navigateWithTransition(to);
  };

  return (
    <a
      href={to}
      aria-current={isActive ? 'page' : undefined}
      className={resolvedClass}
      onClick={handleClick}
      {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
    >
      {resolvedChildren}
    </a>
  );
}
