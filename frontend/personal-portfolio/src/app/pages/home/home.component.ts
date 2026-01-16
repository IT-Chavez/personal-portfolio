import { Component, ElementRef, OnInit, OnDestroy, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import * as THREE from 'three';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, OnDestroy {
  // Référence au canvas HTML pour le rendu Three.js
  canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  
  // Variables Three.js principales
  private scene!: THREE.Scene;              // La scène 3D qui contient tous les objets
  private camera!: THREE.PerspectiveCamera; // La caméra qui définit la vue
  private renderer!: THREE.WebGLRenderer;   // Le renderer qui dessine la scène
  private animationId?: number;             // ID de l'animation pour pouvoir l'arrêter
  private raycaster!: THREE.Raycaster;      // Pour détecter les clics sur les objets 3D
  
  // Variables Three.js pour le fond animé
  private particles!: THREE.Points;         // Les particules (étoiles) en arrière-plan

  constructor(private router: Router) {}

  ngOnInit() {
    // Initialisation au chargement du composant
    this.initThree();              // Créer la scène, caméra, renderer
    this.addParticles();           // Créer les étoiles
    this.addEventListeners();      // Ajouter les écouteurs d'événements
    this.animate();                // Démarrer la boucle d'animation
  }

  private initThree() {
    // Créer la scène 3D
    this.scene = new THREE.Scene();
    // Pas de background - le canvas sera transparent pour voir le gradient CSS
    
    // Créer la caméra perspective (comme l'œil humain)
    const aspect = window.innerWidth / window.innerHeight; // Ratio largeur/hauteur
    this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
    
    // Adapter la position de la caméra selon la taille d'écran
    const isMobile = window.innerWidth < 768;
    this.camera.position.z = isMobile ? 4 : 6; // Caméra plus proche pour voir la planète
    
    // Créer le renderer WebGL
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas().nativeElement,
      antialias: true, // Lissage des bords
      alpha: true // Activer la transparence
    });
    this.renderer.setClearColor(0x000000, 0); // Fond transparent
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Pour les écrans haute résolution
    
    // Créer le raycaster pour détecter les clics sur les objets
    this.raycaster = new THREE.Raycaster();
    
    // Ajouter les lumières pour voir les objets
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5); // Lumière ambiante (éclaire tout uniformément)
    this.scene.add(ambientLight);
    
    const pointLight1 = new THREE.PointLight(0xa855f7, 1); // Lumière violette
    pointLight1.position.set(5, 5, 5);
    this.scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0xec4899, 1); // Lumière rose
    pointLight2.position.set(-5, -5, 5);
    this.scene.add(pointLight2);
  }



  private addParticles() {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    
    // Créer 1000 points aléatoires dans l'espace
    for (let i = 0; i < 1000; i++) {
      vertices.push(
        (Math.random() - 0.5) * 20, // Position X aléatoire
        (Math.random() - 0.5) * 20, // Position Y aléatoire
        (Math.random() - 0.5) * 20  // Position Z aléatoire
      );
    }
    
    // Créer la géométrie des particules
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    const material = new THREE.PointsMaterial({
      color: 0xa855f7,       // Couleur violette
      size: 0.05,            // Taille des points
      transparent: true,
      opacity: 0.6           // Semi-transparent
    });
    
    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles); // Ajouter les particules à la scène
  }

  private addEventListeners() {
    // Écouter le redimensionnement de la fenêtre
    window.addEventListener('resize', this.onResize.bind(this));
  }

  private onResize() {
    // Adapter la caméra et le renderer à la nouvelle taille de fenêtre
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    // Mettre à jour l'aspect ratio de la caméra
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    
    // Mettre à jour la taille du renderer
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  private animate() {
    // Boucle d'animation (appelée ~60 fois par seconde)
    this.animationId = requestAnimationFrame(() => this.animate());
    
    // Faire tourner les étoiles (particules) lentement
    this.particles.rotation.y += 0.0005;
    this.particles.rotation.x += 0.0002;
    
    // Rendre la scène avec la caméra
    this.renderer.render(this.scene, this.camera);
  }

  ngOnDestroy() {
    // Nettoyage quand le composant est détruit
    
    // Arrêter la boucle d'animation
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    
    // Libérer la mémoire des objets Three.js
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        if (object.material instanceof THREE.Material) {
          object.material.dispose();
        }
      }
    });
    
    // Libérer le renderer
    this.renderer.dispose();
  }
}