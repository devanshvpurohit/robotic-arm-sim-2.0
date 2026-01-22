/**
 * 3D Scene Manager for Robotic Arm Simulation
 * Handles Three.js scene, camera, lighting, and rendering
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class SceneManager {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.robotArm = null;

        this.init();
        this.setupLighting();
        this.setupEnvironment();
        this.createRobotArm();
        this.createTargetMarker();
    }

    init() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xffffff);
        this.scene.fog = new THREE.FogExp2(0xe8e8e8, 0.008);

        // Camera
        this.camera = new THREE.PerspectiveCamera(
            50,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(28, 22, 28);
        this.camera.lookAt(0, 8, 0);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;

        this.container.appendChild(this.renderer.domElement);

        // Controls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 10;
        this.controls.maxDistance = 80;
        this.controls.maxPolarAngle = Math.PI / 2 - 0.05;
        this.controls.target.set(0, 8, 0);

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404060, 1.5);
        this.scene.add(ambientLight);

        // Main directional light (sun)
        const mainLight = new THREE.DirectionalLight(0xffffff, 2);
        mainLight.position.set(15, 25, 15);
        mainLight.castShadow = true;
        mainLight.shadow.mapSize.width = 2048;
        mainLight.shadow.mapSize.height = 2048;
        mainLight.shadow.camera.near = 0.5;
        mainLight.shadow.camera.far = 50;
        mainLight.shadow.camera.left = -25;
        mainLight.shadow.camera.right = 25;
        mainLight.shadow.camera.top = 25;
        mainLight.shadow.camera.bottom = -25;
        this.scene.add(mainLight);

        // Fill light
        const fillLight = new THREE.DirectionalLight(0x7799ff, 0.8);
        fillLight.position.set(-10, 10, -10);
        this.scene.add(fillLight);

        // Accent spotlight (cyan)
        const spotLight = new THREE.SpotLight(0x38bdf8, 6);
        spotLight.position.set(-12, 15, -8);
        spotLight.angle = Math.PI / 6;
        spotLight.penumbra = 0.5;
        spotLight.decay = 2;
        spotLight.distance = 40;
        spotLight.castShadow = true;
        this.scene.add(spotLight);

        // Rim light
        const rimLight = new THREE.PointLight(0xff9955, 2, 50);
        rimLight.position.set(8, 5, -15);
        this.scene.add(rimLight);
    }

    setupEnvironment() {
        // Ground plane - white for engineering paper look
        const planeGeometry = new THREE.PlaneGeometry(200, 200);
        const planeMaterial = new THREE.MeshStandardMaterial({
            color: 0xfafafa,
            roughness: 0.95,
            metalness: 0.05
        });
        const plane = new THREE.Mesh(planeGeometry, planeMaterial);
        plane.rotation.x = -Math.PI / 2;
        plane.receiveShadow = true;
        this.scene.add(plane);

        // Engineering Grid - Primary (10 unit spacing)
        const gridSize = 100;
        const gridDivisions = 20;
        const gridHelper = new THREE.GridHelper(gridSize, gridDivisions, 0x000000, 0x333333);
        gridHelper.material.opacity = 0.8;
        gridHelper.material.transparent = true;
        this.scene.add(gridHelper);

        // Fine Grid - Secondary (1 unit spacing)
        const fineGridHelper = new THREE.GridHelper(gridSize, gridDivisions * 5, 0x666666, 0xaaaaaa);
        fineGridHelper.material.opacity = 0.25;
        fineGridHelper.material.transparent = true;
        fineGridHelper.position.y = 0.01;
        this.scene.add(fineGridHelper);

        // Coordinate Axes with Engineering Style
        this.createCoordinateAxes();

        // Measurement Circles (like CAD software)
        this.createMeasurementCircles();

        // Blueprint-style Reference Lines
        this.createBlueprintLines();

        // Technical Annotations
        this.createTechnicalAnnotations();

        // Atmospheric particles
        this.createParticles();
    }

    createCoordinateAxes() {
        const axisLength = 40;
        const axisThickness = 0.15;

        // X Axis - Red
        const xAxisGeometry = new THREE.CylinderGeometry(axisThickness, axisThickness, axisLength, 8);
        const xAxisMaterial = new THREE.MeshBasicMaterial({ color: 0xff3333 });
        const xAxis = new THREE.Mesh(xAxisGeometry, xAxisMaterial);
        xAxis.rotation.z = Math.PI / 2;
        xAxis.position.set(axisLength / 2, 0.02, 0);
        this.scene.add(xAxis);

        // X Axis Arrow
        const xArrow = new THREE.Mesh(
            new THREE.ConeGeometry(0.4, 1, 8),
            xAxisMaterial
        );
        xArrow.rotation.z = -Math.PI / 2;
        xArrow.position.set(axisLength, 0.02, 0);
        this.scene.add(xArrow);

        // Y Axis - Green
        const yAxisGeometry = new THREE.CylinderGeometry(axisThickness, axisThickness, axisLength, 8);
        const yAxisMaterial = new THREE.MeshBasicMaterial({ color: 0x33ff33 });
        const yAxis = new THREE.Mesh(yAxisGeometry, yAxisMaterial);
        yAxis.position.set(0, axisLength / 2, 0);
        this.scene.add(yAxis);

        // Y Axis Arrow
        const yArrow = new THREE.Mesh(
            new THREE.ConeGeometry(0.4, 1, 8),
            yAxisMaterial
        );
        yArrow.position.set(0, axisLength, 0);
        this.scene.add(yArrow);

        // Z Axis - Blue
        const zAxisGeometry = new THREE.CylinderGeometry(axisThickness, axisThickness, axisLength, 8);
        const zAxisMaterial = new THREE.MeshBasicMaterial({ color: 0x3333ff });
        const zAxis = new THREE.Mesh(zAxisGeometry, zAxisMaterial);
        zAxis.rotation.x = Math.PI / 2;
        zAxis.position.set(0, 0.02, axisLength / 2);
        this.scene.add(zAxis);

        // Z Axis Arrow
        const zArrow = new THREE.Mesh(
            new THREE.ConeGeometry(0.4, 1, 8),
            zAxisMaterial
        );
        zArrow.rotation.x = -Math.PI / 2;
        zArrow.position.set(0, 0.02, axisLength);
        this.scene.add(zArrow);

        // Axis Labels using sprites (simplified - actual text would need canvas textures)
        // Add small spheres at axis tips as markers
        const markers = [
            { pos: [axisLength + 1, 0, 0], color: 0xff3333 },
            { pos: [0, axisLength + 1, 0], color: 0x33ff33 },
            { pos: [0, 0, axisLength + 1], color: 0x3333ff }
        ];

        markers.forEach(marker => {
            const markerMesh = new THREE.Mesh(
                new THREE.SphereGeometry(0.3, 8, 8),
                new THREE.MeshBasicMaterial({ color: marker.color })
            );
            markerMesh.position.set(...marker.pos);
            this.scene.add(markerMesh);
        });
    }

    createMeasurementCircles() {
        // Concentric circles for measurement reference (like CAD)
        const radii = [10, 20, 30, 40];
        const circleColor = 0x0066cc;

        radii.forEach((radius, index) => {
            const circleGeometry = new THREE.RingGeometry(radius - 0.05, radius + 0.05, 64);
            const circleMaterial = new THREE.MeshBasicMaterial({
                color: circleColor,
                transparent: true,
                opacity: 0.35 - (index * 0.05),
                side: THREE.DoubleSide
            });
            const circle = new THREE.Mesh(circleGeometry, circleMaterial);
            circle.rotation.x = -Math.PI / 2;
            circle.position.y = 0.05;
            this.scene.add(circle);

            // Add tick marks every 45 degrees
            for (let angle = 0; angle < 360; angle += 45) {
                const rad = (angle * Math.PI) / 180;
                const tickLength = 0.8;
                const tickGeometry = new THREE.BoxGeometry(0.08, 0.01, tickLength);
                const tickMaterial = new THREE.MeshBasicMaterial({
                    color: 0x333333,
                    transparent: true,
                    opacity: 0.5
                });
                const tick = new THREE.Mesh(tickGeometry, tickMaterial);
                tick.position.set(
                    Math.cos(rad) * radius,
                    0.06,
                    Math.sin(rad) * radius
                );
                tick.rotation.y = -rad;
                this.scene.add(tick);
            }
        });
    }

    createBlueprintLines() {
        // Create blueprint-style construction lines
        const lineMaterial = new THREE.LineBasicMaterial({
            color: 0x0066cc,
            transparent: true,
            opacity: 0.3
        });

        // Radial lines from center
        for (let angle = 0; angle < 360; angle += 30) {
            const rad = (angle * Math.PI) / 180;
            const points = [];
            points.push(new THREE.Vector3(0, 0.03, 0));
            points.push(new THREE.Vector3(Math.cos(rad) * 45, 0.03, Math.sin(rad) * 45));

            const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
            const line = new THREE.Line(lineGeometry, lineMaterial);
            this.scene.add(line);
        }

        // Cross-hair at center
        const crosshairSize = 2;
        const crosshairMaterial = new THREE.LineBasicMaterial({
            color: 0xff6600,
            transparent: true,
            opacity: 0.8
        });

        const crosshairPoints1 = [
            new THREE.Vector3(-crosshairSize, 0.04, 0),
            new THREE.Vector3(crosshairSize, 0.04, 0)
        ];
        const crosshair1 = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(crosshairPoints1),
            crosshairMaterial
        );
        this.scene.add(crosshair1);

        const crosshairPoints2 = [
            new THREE.Vector3(0, 0.04, -crosshairSize),
            new THREE.Vector3(0, 0.04, crosshairSize)
        ];
        const crosshair2 = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(crosshairPoints2),
            crosshairMaterial
        );
        this.scene.add(crosshair2);
    }

    createTechnicalAnnotations() {
        // Create dimension marker lines at ground plane edges
        const markerMaterial = new THREE.MeshBasicMaterial({
            color: 0xff8800,
            transparent: true,
            opacity: 0.6
        });

        // Corner markers
        const cornerPositions = [
            [45, 0.1, 45], [-45, 0.1, 45],
            [45, 0.1, -45], [-45, 0.1, -45]
        ];

        cornerPositions.forEach(pos => {
            const marker = new THREE.Mesh(
                new THREE.BoxGeometry(0.5, 0.2, 0.5),
                markerMaterial
            );
            marker.position.set(...pos);
            this.scene.add(marker);

            // Small vertical line
            const vertLine = new THREE.Mesh(
                new THREE.CylinderGeometry(0.05, 0.05, 2, 8),
                new THREE.MeshBasicMaterial({ color: 0xff8800, transparent: true, opacity: 0.7 })
            );
            vertLine.position.set(pos[0], 1, pos[2]);
            this.scene.add(vertLine);
        });
    }

    createParticles() {
        const particleCount = 200;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 60;
            positions[i + 1] = Math.random() * 40;
            positions[i + 2] = (Math.random() - 0.5) * 60;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0x38bdf8,
            size: 0.15,
            transparent: true,
            opacity: 0.4,
            sizeAttenuation: true
        });

        const particles = new THREE.Points(geometry, material);
        this.scene.add(particles);
    }

    createRobotArm() {
        // Configuration matching the reference image proportions
        const ARM_CONFIG = {
            baseHeight: 3.5,
            lowerArmLength: 10,
            upperArmLength: 9,
            color: 0x5a6e7c // Grey/Greenish 3D printed plastic color
        };

        // --- Materials ---
        const plasticMaterial = new THREE.MeshStandardMaterial({
            color: ARM_CONFIG.color,
            roughness: 0.8, // Matte look
            metalness: 0.1,
            flatShading: true // Enhances the low-poly/3D printed look
        });

        const blackMetalMaterial = new THREE.MeshStandardMaterial({
            color: 0x111111,
            roughness: 0.5,
            metalness: 0.5
        });

        const boltMaterial = new THREE.MeshStandardMaterial({
            color: 0x000000,
            roughness: 0.3,
            metalness: 0.8
        });

        const electronicsMaterial = new THREE.MeshBasicMaterial({
            color: 0x222222 // Dark interior
        });

        const blueLedMaterial = new THREE.MeshBasicMaterial({
            color: 0x0088ff
        });

        // Robot arm hierarchy
        const baseGroup = new THREE.Group();
        baseGroup.name = 'robotBase';
        this.scene.add(baseGroup);

        // --- 1. Base Structure (Boxy electronics enclosure) ---
        // Main block
        const baseMesh = new THREE.Mesh(
            new THREE.BoxGeometry(8, 4, 12),
            plasticMaterial
        );
        baseMesh.position.y = 2; // Half height
        baseMesh.castShadow = true;
        baseMesh.receiveShadow = true;
        baseGroup.add(baseMesh);

        // "Cutout" for electronics (Simulated with a smaller inset box)
        const windowFrame = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 3, 6),
            plasticMaterial
        );
        windowFrame.position.set(4, 2, 0); // Side
        // baseGroup.add(windowFrame); // Logic gap, let's just put the electronics ON the side

        // Electronics Window (Visual only)
        const electronicsWindow = new THREE.Mesh(
            new THREE.BoxGeometry(0.2, 2.5, 5),
            new THREE.MeshBasicMaterial({ color: 0x110000 })
        );
        electronicsWindow.position.set(4.01, 2, 2);
        baseGroup.add(electronicsWindow);

        // Add some "Wires" inside the window
        const wire1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4), new THREE.MeshBasicMaterial({ color: 0xff0000 }));
        wire1.rotation.z = Math.PI / 2;
        wire1.position.set(4.1, 2.2, 2);
        baseGroup.add(wire1);

        const wire2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4), new THREE.MeshBasicMaterial({ color: 0xffaa00 }));
        wire2.rotation.z = Math.PI / 2;
        wire2.rotation.y = 0.2;
        wire2.position.set(4.1, 1.8, 2);
        baseGroup.add(wire2);

        // Blue Status LED
        const led = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.2, 0.1, 16),
            blueLedMaterial
        );
        led.rotation.x = Math.PI / 2;
        led.position.set(0, 2.5, 6.01); // Front face
        baseGroup.add(led);

        // LED Glow
        const ledLight = new THREE.PointLight(0x0088ff, 1, 5);
        ledLight.position.set(0, 2.5, 6.5);
        baseGroup.add(ledLight);

        // Turntable (Rotates Y)
        const shoulderGroup = new THREE.Group();
        shoulderGroup.name = 'shoulder';
        shoulderGroup.position.y = 4.0;
        baseGroup.add(shoulderGroup);

        // Shoulder Bracket (U-Shape base)
        const shoulderBase = new THREE.Mesh(
            new THREE.CylinderGeometry(3.5, 4, 1, 32),
            plasticMaterial
        );
        shoulderBase.position.y = 0.5;
        shoulderGroup.add(shoulderBase);

        // Shoulder Uprights
        const uprightGeom = new THREE.BoxGeometry(1.5, 4, 3);
        const uprightL = new THREE.Mesh(uprightGeom, plasticMaterial);
        uprightL.position.set(-1.5, 2.5, 0);
        shoulderGroup.add(uprightL);

        const uprightR = new THREE.Mesh(uprightGeom, plasticMaterial);
        uprightR.position.set(1.5, 2.5, 0);
        shoulderGroup.add(uprightR);

        // --- 2. Lower Arm (Rotates X) ---
        const lowerArmPivot = new THREE.Group();
        lowerArmPivot.name = 'lowerArmPivot';
        lowerArmPivot.position.y = 3.5; // Pivot height
        shoulderGroup.add(lowerArmPivot);

        // Black Axle Bolt
        const shoulderBolt = new THREE.Mesh(
            new THREE.CylinderGeometry(0.6, 0.6, 5, 16),
            boltMaterial
        );
        shoulderBolt.rotation.z = Math.PI / 2;
        lowerArmPivot.add(shoulderBolt);

        // Main Arm Structure
        const armWidth = 2.4;
        const lowerArmMesh = new THREE.Mesh(
            new THREE.BoxGeometry(armWidth, ARM_CONFIG.lowerArmLength + 2, 2.5),
            plasticMaterial
        );
        lowerArmMesh.position.y = ARM_CONFIG.lowerArmLength / 2;
        // Chamfer look by adding cylinder at top
        const elbowCyl = new THREE.Mesh(
            new THREE.CylinderGeometry(1.25, 1.25, armWidth, 16),
            plasticMaterial
        );
        elbowCyl.rotation.z = Math.PI / 2;
        elbowCyl.position.y = ARM_CONFIG.lowerArmLength;
        lowerArmMesh.add(elbowCyl);

        lowerArmPivot.add(lowerArmMesh);

        // --- 3. Elbow / Upper Arm (Rotates X) ---
        const elbowGroup = new THREE.Group();
        elbowGroup.name = 'elbow';
        elbowGroup.position.y = ARM_CONFIG.lowerArmLength;
        lowerArmPivot.add(elbowGroup);

        // Axle Bolt
        const elbowBolt = new THREE.Mesh(
            new THREE.CylinderGeometry(0.5, 0.5, armWidth + 0.5, 16),
            boltMaterial
        );
        elbowBolt.rotation.z = Math.PI / 2;
        elbowGroup.add(elbowBolt);

        const upperArmPivot = new THREE.Group();
        upperArmPivot.name = 'upperArmPivot';
        elbowGroup.add(upperArmPivot);

        // Upper Arm Structure (Slightly thinner)
        const upperArmMesh = new THREE.Mesh(
            new THREE.BoxGeometry(2, ARM_CONFIG.upperArmLength + 1, 2),
            plasticMaterial
        );
        upperArmMesh.position.y = ARM_CONFIG.upperArmLength / 2;
        upperArmPivot.add(upperArmMesh);

        // --- 4. Gripper End Effector ---
        // Wrist/Hand Mount
        const wristGroup = new THREE.Group();
        wristGroup.position.y = ARM_CONFIG.upperArmLength;
        upperArmPivot.add(wristGroup);

        // Wrist Servo Block
        const servoBlock = new THREE.Mesh(
            new THREE.BoxGeometry(3, 4, 3.5),
            plasticMaterial
        );
        servoBlock.position.y = 1;
        servoBlock.rotation.x = Math.PI / 4; // Angled down like in the picture
        wristGroup.add(servoBlock);

        // Gripper Rails
        const rail = new THREE.Mesh(
            new THREE.BoxGeometry(4, 0.5, 1),
            blackMetalMaterial
        );
        rail.position.set(0, 2.5, 1.5);
        rail.rotation.x = Math.PI / 4;
        wristGroup.add(rail);

        // Jaws
        const jawGeom = new THREE.BoxGeometry(1, 1.5, 2.5);
        const padGeom = new THREE.BoxGeometry(0.2, 1.5, 2.5);

        // Left Jaw
        const leftJaw = new THREE.Group();
        const lJawBlock = new THREE.Mesh(jawGeom, plasticMaterial);
        const lJawPad = new THREE.Mesh(padGeom, new THREE.MeshBasicMaterial({ color: 0x333333 }));
        lJawPad.position.x = 0.5;
        leftJaw.add(lJawBlock);
        leftJaw.add(lJawPad);

        // Initial position (Open)
        leftJaw.position.set(-1.0, 2.0, 1.8);
        leftJaw.rotation.x = Math.PI / 4;
        wristGroup.add(leftJaw);

        // Right Jaw
        const rightJaw = new THREE.Group();
        const rJawBlock = new THREE.Mesh(jawGeom, plasticMaterial);
        const rJawPad = new THREE.Mesh(padGeom, new THREE.MeshBasicMaterial({ color: 0x333333 }));
        rJawPad.position.x = -0.5;
        rightJaw.add(rJawBlock);
        rightJaw.add(rJawPad);

        rightJaw.position.set(1.0, 2.0, 1.8);
        rightJaw.rotation.x = Math.PI / 4;
        wristGroup.add(rightJaw);

        // Rubber Band (Visual)
        const rubberBand = new THREE.Mesh(
            new THREE.TorusGeometry(1.5, 0.05, 8, 32),
            new THREE.MeshBasicMaterial({ color: 0xffffaa })
        );
        rubberBand.position.set(0, 1.5, 2.2);
        rubberBand.rotation.x = Math.PI / 4;
        rubberBand.scale.y = 0.5;
        wristGroup.add(rubberBand);

        this.robotArm = {
            base: baseGroup,
            shoulder: shoulderGroup,
            lowerArmPivot,
            elbow: elbowGroup,
            upperArmPivot,
            wrist: wristGroup,
            gripper: {
                left: leftJaw,
                right: rightJaw
            }
        };
    }

    updateWristGlobal(targetGlobalQuaternion) {
        if (!this.robotArm || !this.robotArm.wrist) return;

        const wrist = this.robotArm.wrist;

        // Ensure parents matrices are updated to get correct world orientation
        wrist.parent.updateWorldMatrix(true, false);

        // Get parent's world quaternion
        const parentQuaternion = new THREE.Quaternion();
        wrist.parent.getWorldQuaternion(parentQuaternion);

        // Calculate inverse of parent rotation
        const inverseParent = parentQuaternion.clone().invert();

        // Apply inverse parent rotation to target global rotation
        // local = parent_inverse * global
        const localQuaternion = inverseParent.multiply(targetGlobalQuaternion);

        wrist.quaternion.copy(localQuaternion);
    }

    createTargetMarker() {
        const markerGroup = new THREE.Group();
        markerGroup.name = 'targetMarker';

        // Core sphere
        const coreMesh = new THREE.Mesh(
            new THREE.IcosahedronGeometry(0.6, 1),
            new THREE.MeshBasicMaterial({
                color: 0x38bdf8,
                wireframe: true
            })
        );
        markerGroup.add(coreMesh);

        // Outer glow ring
        const ringMesh = new THREE.Mesh(
            new THREE.RingGeometry(1.2, 1.5, 32),
            new THREE.MeshBasicMaterial({
                color: 0x38bdf8,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.3
            })
        );
        ringMesh.rotation.x = Math.PI / 2;
        markerGroup.add(ringMesh);

        // Point light
        const markerLight = new THREE.PointLight(0x38bdf8, 2, 8);
        markerGroup.add(markerLight);

        this.scene.add(markerGroup);
        this.targetMarker = markerGroup;
    }

    updateArmAngles(angles) {
        if (!this.robotArm) return;

        this.robotArm.shoulder.rotation.y = angles.base;
        this.robotArm.lowerArmPivot.rotation.x = angles.shoulder;
        this.robotArm.upperArmPivot.rotation.x = angles.elbow;
    }

    updateGripper(openAmount) {
        // openAmount: 0 (Closed) to 1 (Open)
        if (!this.robotArm || !this.robotArm.gripper) return;

        const maxOffset = 1.0;
        const minOffset = 0.3;

        const currentOffset = minOffset + (openAmount * (maxOffset - minOffset));

        this.robotArm.gripper.left.position.x = -currentOffset;
        this.robotArm.gripper.right.position.x = currentOffset;
    }

    // Deprecated finger update, redirected to gripper
    updateFingers(fingerAngles) {
        // Use Index-Thumb distance proxy or just thumb curl to trigger gripper
        // If index curl + thumb curl > threshold -> Close gripper
        // Or simply map pinch strength

        // Simple logic: Use Index Proximal bend as gripper control
        // Straight (0) = Open, Bent (1) = Closed
        if (fingerAngles.index) {
            // Invert logic: Bent (1) should be Closed (0 openAmount)
            // Straight (0) should be Open (1 openAmount)
            const openAmount = 1.0 - fingerAngles.index.proximal;
            this.updateGripper(openAmount);
        }
    }

    updateTargetMarker(position) {
        if (!this.targetMarker) return;

        this.targetMarker.position.copy(position);
        this.targetMarker.rotation.y += 0.015;
        this.targetMarker.rotation.z += 0.01;
    }

    render() {
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    dispose() {
        this.renderer.dispose();
        this.controls.dispose();
    }
}
