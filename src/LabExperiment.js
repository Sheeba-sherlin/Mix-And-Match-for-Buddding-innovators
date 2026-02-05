import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import './LabExperiment.css';

const LabExperiment = () => {
    // State management
    const [currentExperiment, setCurrentExperiment] = useState(null);
    const [circuitState, setCircuitState] = useState({ current: false, resistance: 100 });
    const [pendulumState, setPendulumState] = useState({ swinging: false, angle: 0, period: 0 });
    const [volcanoCurrentStep, setVolcanoCurrentStep] = useState(1);
    const [hookesCurrentStep, setHookesCurrentStep] = useState(1);
    const [hookesCurrentLoad, setHookesCurrentLoad] = useState(0);
    const [hookesMeasurements, setHookesMeasurements] = useState([]);
    const [volcanoObservations, setVolcanoObservations] = useState("Click the buttons above to start your experiment!");
    const [hookesObservations, setHookesObservations] = useState("Click the buttons above to start the experiment!");
    const [ohmsObservations, setOhmsObservations] = useState("Voltage: 5V, Current: 0A, Resistance: 100Ω");
    const [pendulumObservations, setPendulumObservations] = useState("Length: 50cm, Period: ---, Calculated g: ---");
    
    // Tab states
    const [volcanoTab, setVolcanoTab] = useState('theory');
    const [hookesTab, setHookesTab] = useState('theory');
    const [ohmsTab, setOhmsTab] = useState('theory');
    const [pendulumTab, setPendulumTab] = useState('theory');

    // Refs for Three.js
    const volcanoCanvasRef = useRef(null);
    const hookesCanvasRef = useRef(null);
    const volcanoSceneRef = useRef(null);
    const hookesSceneRef = useRef(null);
    const pendulumIntervalRef = useRef(null);
    const pendulumStartTimeRef = useRef(0);

    // Three.js object refs
    const volcanoObjectsRef = useRef({
        scene: null,
        camera: null,
        renderer: null,
        bottle: null,
        bakingSoda: null,
        vinegar: null,
        bubbles: [],
        animationId: null
    });

    const hookesObjectsRef = useRef({
        scene: null,
        camera: null,
        renderer: null,
        stand: null,
        spring: null,
        springGroup: null,
        ruler: null,
        pointer: null,
        weights: [],
        naturalLength: 15,
        springConstant: 20,
        animationId: null
    });

    // Experiments data
    const experiments = [
        {
            id: 'volcano',
            icon: '🌋',
            title: 'Volcano Eruption',
            description: 'Chemical Reaction',
            difficulty: 'easy'
        },
        {
            id: 'hookes',
            icon: '🗜️',
            title: "Hooke's Law",
            description: 'Spring Forces',
            difficulty: 'medium'
        },
        {
            id: 'ohms',
            icon: '⚡',
            title: "Ohm's Law",
            description: 'Electric Circuits',
            difficulty: 'medium'
        },
        {
            id: 'pendulum',
            icon: '⏰',
            title: 'Simple Pendulum',
            description: 'Measuring Gravity',
            difficulty: 'hard'
        }
    ];

    // Navigation functions
    const openExperiment = (experimentId) => {
        setCurrentExperiment(experimentId);
    };

    const goToIndex = () => {
        setCurrentExperiment(null);
        stopAllAnimations();
    };

    const stopAllAnimations = () => {
        if (pendulumIntervalRef.current) {
            clearInterval(pendulumIntervalRef.current);
            pendulumIntervalRef.current = null;
        }
        setPendulumState({ swinging: false, angle: 0, period: 0 });
        setCircuitState(prev => ({ ...prev, current: false }));
    };

    const showSection = (experimentId, sectionName) => {
        if (experimentId === 'volcano') setVolcanoTab(sectionName);
        if (experimentId === 'hookes') setHookesTab(sectionName);
        if (experimentId === 'ohms') setOhmsTab(sectionName);
        if (experimentId === 'pendulum') setPendulumTab(sectionName);

        if (sectionName === 'practice') {
            setTimeout(() => {
                if (experimentId === 'volcano' && !volcanoObjectsRef.current.scene) {
                    initVolcano3DScene();
                } else if (experimentId === 'hookes' && !hookesObjectsRef.current.scene) {
                    initHookes3DScene();
                }
            }, 100);
        }
    };

    // Initialize 3D scenes when switching experiments
    useEffect(() => {
        if (currentExperiment === 'volcano' && volcanoTab === 'practice') {
            setTimeout(() => {
                if (!volcanoObjectsRef.current.scene) {
                    initVolcano3DScene();
                }
            }, 100);
        } else if (currentExperiment === 'hookes' && hookesTab === 'practice') {
            setTimeout(() => {
                if (!hookesObjectsRef.current.scene) {
                    initHookes3DScene();
                }
            }, 100);
        }
    }, [currentExperiment, volcanoTab, hookesTab]);

    const playTheoryVideo = (experiment) => {
        alert(`Playing ${experiment} theory video... This is a simulation!`);
    };

    // VOLCANO EXPERIMENT FUNCTIONS
    const initVolcano3DScene = () => {
        const canvas = volcanoCanvasRef.current;
        if (!canvas) {
            console.log('Canvas not found');
            return;
        }

        // Ensure canvas has dimensions
        const width = canvas.clientWidth || 800;
        const height = canvas.clientHeight || 400;

        console.log('Initializing volcano scene with dimensions:', width, height);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x87CEEB);

        const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        camera.position.set(0, 2, 5);

        const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
        renderer.setSize(width, height);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 5);
        directionalLight.castShadow = true;
        scene.add(directionalLight);

        // Create lab table
        const tableGeometry = new THREE.BoxGeometry(6, 0.2, 4);
        const tableMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        const table = new THREE.Mesh(tableGeometry, tableMaterial);
        table.position.y = -1;
        table.receiveShadow = true;
        scene.add(table);

        // Create bottle (volcano)
        const bottleGeometry = new THREE.CylinderGeometry(0.3, 0.5, 2, 16);
        const bottleMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x228B22, 
            transparent: true, 
            opacity: 0.7 
        });
        const bottle = new THREE.Mesh(bottleGeometry, bottleMaterial);
        bottle.position.y = 0;
        bottle.castShadow = true;
        scene.add(bottle);

        volcanoObjectsRef.current = {
            scene,
            camera,
            renderer,
            bottle,
            bakingSoda: null,
            vinegar: null,
            bubbles: []
        };

        animateVolcano();
    };

    const animateVolcano = () => {
        const { scene, camera, renderer, bottle, bubbles } = volcanoObjectsRef.current;
        if (!renderer || !scene || !camera) return;

        const animationId = requestAnimationFrame(animateVolcano);
        volcanoObjectsRef.current.animationId = animationId;

        bubbles.forEach((bubble, index) => {
            bubble.position.y += 0.05;
            bubble.scale.multiplyScalar(1.02);
            
            if (bubble.position.y > 3 || bubble.scale.x > 2) {
                scene.remove(bubble);
                bubbles.splice(index, 1);
            }
        });

        if (bottle) {
            bottle.rotation.y += 0.005;
        }

        renderer.render(scene, camera);
    };

    const addBakingSoda = () => {
        if (volcanoCurrentStep !== 1) return;

        const { scene, bottle } = volcanoObjectsRef.current;
        const sodaGeometry = new THREE.SphereGeometry(0.1, 8, 6);
        const sodaMaterial = new THREE.MeshLambertMaterial({ color: 0xFFFFFF });
        const bakingSoda = new THREE.Mesh(sodaGeometry, sodaMaterial);
        bakingSoda.position.set(0, 0.5, 0);
        scene.add(bakingSoda);

        volcanoObjectsRef.current.bakingSoda = bakingSoda;
        setVolcanoCurrentStep(2);
        updateVolcanoObservations("✅ Added white baking soda powder to the bottle.");
        bottle.material.color.setHex(0x90EE90);
        addVolcanoSparkles(bottle.position);
    };

    const addVinegar = () => {
        if (volcanoCurrentStep !== 2) return;

        const { scene, bottle } = volcanoObjectsRef.current;
        const vinegarGeometry = new THREE.SphereGeometry(0.15, 8, 6);
        const vinegarMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xFFFF00, 
            transparent: true, 
            opacity: 0.7 
        });
        const vinegar = new THREE.Mesh(vinegarGeometry, vinegarMaterial);
        vinegar.position.set(0, 0.3, 0);
        scene.add(vinegar);

        volcanoObjectsRef.current.vinegar = vinegar;
        setVolcanoCurrentStep(3);
        updateVolcanoObservations("✅ Added vinegar (acid) to the baking soda (base). Ready for reaction!");
        bottle.material.color.setHex(0xFFD700);
        addVolcanoSparkles(bottle.position);
    };

    const mixIngredients = () => {
        if (volcanoCurrentStep !== 3) return;

        createVolcanoEruption();
        setVolcanoCurrentStep(4);
        updateVolcanoObservations("🌋 ERUPTION! Fizzing, bubbling, and foaming as CO₂ gas is produced from the chemical reaction!");
        volcanoObjectsRef.current.bottle.material.color.setHex(0xFF4500);
    };

    const createVolcanoEruption = () => {
        const { scene, bottle, bubbles } = volcanoObjectsRef.current;

        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                const bubbleGeometry = new THREE.SphereGeometry(0.1 + Math.random() * 0.2, 8, 6);
                const bubbleMaterial = new THREE.MeshLambertMaterial({ 
                    color: new THREE.Color().setHSL(Math.random(), 0.7, 0.7),
                    transparent: true,
                    opacity: 0.8
                });
                const bubble = new THREE.Mesh(bubbleGeometry, bubbleMaterial);
                
                bubble.position.set(
                    (Math.random() - 0.5) * 0.5,
                    1 + Math.random() * 0.5,
                    (Math.random() - 0.5) * 0.5
                );
                
                bubbles.push(bubble);
                scene.add(bubble);
            }, i * 100);
        }

        for (let i = 0; i < 10; i++) {
            setTimeout(() => {
                addVolcanoSparkles(bottle.position, 0xFF6B6B);
            }, i * 200);
        }
    };

    const addVolcanoSparkles = (position, color = 0xFFD700) => {
        const { scene } = volcanoObjectsRef.current;
        for (let i = 0; i < 5; i++) {
            const sparkleGeometry = new THREE.SphereGeometry(0.02, 4, 3);
            const sparkleMaterial = new THREE.MeshBasicMaterial({ color: color });
            const sparkle = new THREE.Mesh(sparkleGeometry, sparkleMaterial);
            
            sparkle.position.set(
                position.x + (Math.random() - 0.5) * 0.8,
                position.y + Math.random() * 0.5,
                position.z + (Math.random() - 0.5) * 0.8
            );
            
            scene.add(sparkle);
            setTimeout(() => scene.remove(sparkle), 1000);
        }
    };

    const updateVolcanoObservations = (text) => {
        setVolcanoObservations(prev => prev + '\n' + text);
    };

    const resetVolcanoExperiment = () => {
        const { scene, bottle, bakingSoda, vinegar, bubbles } = volcanoObjectsRef.current;
        
        if (bakingSoda) scene.remove(bakingSoda);
        if (vinegar) scene.remove(vinegar);
        bubbles.forEach(bubble => scene.remove(bubble));
        volcanoObjectsRef.current.bubbles = [];

        bottle.material.color.setHex(0x228B22);
        setVolcanoCurrentStep(1);
        setVolcanoObservations("Click the buttons above to start your experiment!");
    };

    // HOOKE'S LAW FUNCTIONS
    const initHookes3DScene = () => {
        const canvas = hookesCanvasRef.current;
        if (!canvas) {
            console.log('Hookes canvas not found');
            return;
        }

        // Ensure canvas has dimensions
        const width = canvas.clientWidth || 800;
        const height = canvas.clientHeight || 400;

        console.log('Initializing hookes scene with dimensions:', width, height);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x87CEEB);

        const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        camera.position.set(3, 5, 8);

        const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
        renderer.setSize(width, height);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 5);
        directionalLight.castShadow = true;
        scene.add(directionalLight);

        const floorGeometry = new THREE.PlaneGeometry(10, 10);
        const floorMaterial = new THREE.MeshLambertMaterial({ color: 0xe0e0e0 });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -3;
        floor.receiveShadow = true;
        scene.add(floor);

        hookesObjectsRef.current = {
            scene,
            camera,
            renderer,
            stand: null,
            spring: null,
            springGroup: null,
            ruler: null,
            pointer: null,
            weights: [],
            naturalLength: 15,
            springConstant: 20
        };

        animateHookes();
    };

    const animateHookes = () => {
        const { scene, camera, renderer, weights } = hookesObjectsRef.current;
        if (!renderer || !scene || !camera) return;

        const animationId = requestAnimationFrame(animateHookes);
        hookesObjectsRef.current.animationId = animationId;

        if (weights.length > 0) {
            weights.forEach(weight => {
                weight.rotation.y += 0.01;
            });
        }

        renderer.render(scene, camera);
    };

    const setupSpring = () => {
        if (hookesCurrentStep !== 1) return;

        const { scene } = hookesObjectsRef.current;

        // Create stand
        const standGeometry = new THREE.BoxGeometry(2, 0.2, 2);
        const standMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        const stand = new THREE.Mesh(standGeometry, standMaterial);
        stand.position.set(0, 3, 0);
        stand.castShadow = true;
        scene.add(stand);

        // Create spring
        const springGroup = new THREE.Group();
        for (let i = 0; i < 15; i++) {
            const coilGeometry = new THREE.TorusGeometry(0.15, 0.03, 8, 16);
            const coilMaterial = new THREE.MeshLambertMaterial({ color: 0xC0C0C0 });
            const coil = new THREE.Mesh(coilGeometry, coilMaterial);
            coil.position.y = 2.8 - i * 0.2;
            coil.rotation.x = Math.PI / 2;
            springGroup.add(coil);
        }
        scene.add(springGroup);

        // Create ruler
        const rulerGeometry = new THREE.BoxGeometry(0.1, 4, 0.1);
        const rulerMaterial = new THREE.MeshLambertMaterial({ color: 0xFFD700 });
        const ruler = new THREE.Mesh(rulerGeometry, rulerMaterial);
        ruler.position.set(-0.8, 1, 0);
        scene.add(ruler);

        // Create pointer
        const pointerGeometry = new THREE.ConeGeometry(0.05, 0.2, 8);
        const pointerMaterial = new THREE.MeshLambertMaterial({ color: 0xFF0000 });
        const pointer = new THREE.Mesh(pointerGeometry, pointerMaterial);
        pointer.rotation.z = Math.PI / 2;
        pointer.position.set(-0.6, 2.8, 0);
        scene.add(pointer);

        hookesObjectsRef.current.stand = stand;
        hookesObjectsRef.current.springGroup = springGroup;
        hookesObjectsRef.current.ruler = ruler;
        hookesObjectsRef.current.pointer = pointer;

        setHookesCurrentStep(2);
        updateHookesObservations("✅ Spring apparatus set up successfully!");
    };

    const measureNaturalLength = () => {
        if (hookesCurrentStep !== 2) return;
        setHookesCurrentStep(3);
        updateHookesObservations("✅ Natural length measured: 15cm");
    };

    const addWeight = () => {
        if (hookesCurrentStep !== 3) return;

        const { scene, springGroup, pointer, weights } = hookesObjectsRef.current;
        const newLoad = hookesCurrentLoad + 50;

        const weightGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.3, 16);
        const weightMaterial = new THREE.MeshLambertMaterial({ color: 0xFF6B6B });
        const weight = new THREE.Mesh(weightGeometry, weightMaterial);
        
        const extension = (newLoad * 0.0098) / 20 * 100;
        weight.position.set(0, 0.8 - extension / 100 - weights.length * 0.3, 0);
        weight.castShadow = true;
        scene.add(weight);

        weights.push(weight);
        hookesObjectsRef.current.weights = weights;

        springGroup.position.y = -extension / 100;
        pointer.position.y = 2.8 - extension / 100;

        setHookesCurrentLoad(newLoad);
        setHookesCurrentStep(4);
        updateHookesObservations(`✅ Added ${newLoad}g weight. Extension: ${extension.toFixed(2)}cm`);
    };

    const measureExtension = () => {
        if (hookesCurrentStep !== 4) return;

        const weight = hookesCurrentLoad;
        const force = (weight * 0.0098).toFixed(3);
        const extension = ((weight * 0.0098) / 20 * 100).toFixed(2);
        const springConstant = ((parseFloat(force) / (parseFloat(extension) / 100))).toFixed(1);

        const newMeasurement = { weight, force, extension, springConstant };
        setHookesMeasurements(prev => [...prev, newMeasurement]);

        setHookesCurrentStep(3);
        updateHookesObservations(`📊 Measurement recorded: k = ${springConstant} N/m`);
    };

    const updateHookesObservations = (text) => {
        setHookesObservations(prev => prev + '\n' + text);
    };

    const resetHookesExperiment = () => {
        const { scene, stand, springGroup, ruler, pointer, weights } = hookesObjectsRef.current;
        
        if (stand) scene.remove(stand);
        if (springGroup) scene.remove(springGroup);
        if (ruler) scene.remove(ruler);
        if (pointer) scene.remove(pointer);
        weights.forEach(weight => scene.remove(weight));

        hookesObjectsRef.current.weights = [];
        setHookesCurrentStep(1);
        setHookesCurrentLoad(0);
        setHookesMeasurements([]);
        setHookesObservations("Click the buttons above to start the experiment!");
    };

    // OHM'S LAW FUNCTIONS
    const toggleCurrent = () => {
        setCircuitState(prev => {
            const newCurrent = !prev.current;
            const voltage = 5;
            const current = newCurrent ? (voltage / prev.resistance).toFixed(3) : 0;
            setOhmsObservations(`Voltage: ${voltage}V, Current: ${current}A, Resistance: ${prev.resistance}Ω`);
            return { ...prev, current: newCurrent };
        });
    };

    const changeResistance = () => {
        setCircuitState(prev => {
            const resistances = [100, 200, 50, 150];
            const currentIndex = resistances.indexOf(prev.resistance);
            const newResistance = resistances[(currentIndex + 1) % resistances.length];
            
            const voltage = 5;
            const current = prev.current ? (voltage / newResistance).toFixed(3) : 0;
            setOhmsObservations(`Voltage: ${voltage}V, Current: ${current}A, Resistance: ${newResistance}Ω`);
            
            return { ...prev, resistance: newResistance };
        });
    };

    const resetCircuit = () => {
        setCircuitState({ current: false, resistance: 100 });
        setOhmsObservations("Voltage: 5V, Current: 0A, Resistance: 100Ω");
    };

    // PENDULUM FUNCTIONS
    const startPendulum = () => {
        if (pendulumState.swinging) return;

        setPendulumState(prev => ({ ...prev, swinging: true, angle: 45 }));
        pendulumStartTimeRef.current = Date.now();

        let angle = 45;
        let direction = -1;

        pendulumIntervalRef.current = setInterval(() => {
            angle += direction * 2;

            if (angle <= -45) {
                direction = 1;
            } else if (angle >= 45) {
                direction = -1;
            }

            setPendulumState(prev => ({ ...prev, angle }));
        }, 50);

        setPendulumObservations("Pendulum is swinging...");
    };

    const stopPendulum = () => {
        if (!pendulumState.swinging) return;

        if (pendulumIntervalRef.current) {
            clearInterval(pendulumIntervalRef.current);
            pendulumIntervalRef.current = null;
        }

        setPendulumState({ swinging: false, angle: 0, period: 0 });
        setPendulumObservations("Pendulum stopped.");
    };

    const measurePeriod = () => {
        if (!pendulumState.swinging) {
            setPendulumObservations("Start the pendulum first!");
            return;
        }

        const currentTime = Date.now();
        const elapsedTime = (currentTime - pendulumStartTimeRef.current) / 1000;
        const swings = Math.floor(elapsedTime / 2);
        const period = swings > 0 ? (elapsedTime / swings).toFixed(2) : 0;

        const length = 0.5; // 50cm in meters
        const calculatedG = (4 * Math.PI * Math.PI * length) / (period * period);

        setPendulumState(prev => ({ ...prev, period }));
        setPendulumObservations(`Period: ${period}s, Calculated g: ${calculatedG.toFixed(2)} m/s²`);
    };

    const resetPendulum = () => {
        stopPendulum();
        pendulumStartTimeRef.current = 0;
        setPendulumObservations("Length: 50cm, Period: ---, Calculated g: ---");
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (volcanoObjectsRef.current.animationId) {
                cancelAnimationFrame(volcanoObjectsRef.current.animationId);
            }
            if (hookesObjectsRef.current.animationId) {
                cancelAnimationFrame(hookesObjectsRef.current.animationId);
            }
            if (pendulumIntervalRef.current) {
                clearInterval(pendulumIntervalRef.current);
            }
        };
    }, []);

    // Render helper functions
    const getResistorColor = () => {
        const colors = {
            100: 'linear-gradient(90deg, #8B4513, #D2691E)',
            200: 'linear-gradient(90deg, #FF0000, #8B0000)',
            50: 'linear-gradient(90deg, #00FF00, #006400)',
            150: 'linear-gradient(90deg, #0000FF, #000080)'
        };
        return colors[circuitState.resistance];
    };

    // Main render
    return (
        <div style={{ height: '100vh', overflow: 'auto', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            {/* Index Page */}
            {!currentExperiment && (
                <div id="index-page" style={{ minHeight: '100vh', paddingBottom: '60px' }}>
                    <div className="main-header">
                        <h1>🔬 Virtual Science Lab 🔬</h1>
                        <p>Explore fascinating experiments in physics and chemistry!</p>
                    </div>

                    <div className="experiments-grid">
                        {experiments.map(exp => (
                            <div
                                key={exp.id}
                                className="experiment-card"
                                onClick={() => openExperiment(exp.id)}
                            >
                                <span className="experiment-icon">{exp.icon}</span>
                                <h3>{exp.title}</h3>
                                <p>{exp.description}</p>
                                <span className={`difficulty-badge ${exp.difficulty}`}>
                                    {exp.difficulty.charAt(0).toUpperCase() + exp.difficulty.slice(1)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Volcano Experiment Page */}
            {currentExperiment === 'volcano' && (
                <div id="volcano-page" className="experiment-page active" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
                    <div className="experiment-header">
                        <button className="back-button" onClick={goToIndex}>← Back to Lab</button>
                        <h1>Volcano Eruption</h1>
                        <p>Baking Soda & Vinegar Reaction</p>
                    </div>

                    <div className="tab-container">
                        <button
                            className={`tab-button ${volcanoTab === 'theory' ? 'active' : ''}`}
                            onClick={() => showSection('volcano', 'theory')}
                        >
                            Theory
                        </button>
                        <button
                            className={`tab-button ${volcanoTab === 'practice' ? 'active' : ''}`}
                            onClick={() => showSection('volcano', 'practice')}
                        >
                            Practice
                        </button>
                    </div>

                    {volcanoTab === 'theory' && (
                        <div className="content-section active">
                            <div className="theory-content">
                                <div className="theory-video" onClick={() => playTheoryVideo('volcano')}>
                                    <div className="play-button">
                                        <div className="play-icon"></div>
                                    </div>
                                    <div style={{ position: 'absolute', bottom: '20px', left: '20px', fontSize: '0.9em', color: 'rgba(51,51,51,0.7)' }}>
                                        Click to watch the animated explanation!
                                    </div>
                                </div>

                                <div className="formula-display">
                                    NaHCO₃ + CH₃COOH → CO₂ + H₂O + CH₃COONa
                                </div>

                                <div style={{ background: 'rgba(255, 255, 255, 0.15)', padding: '25px', borderRadius: '15px' }}>
                                    <h3 style={{ color: '#FFD700', marginBottom: '15px' }}>What Makes a Volcano Erupt?</h3>
                                    <p>When baking soda (sodium bicarbonate) meets vinegar (acetic acid), they create an amazing chemical reaction! The acid and base react together to produce carbon dioxide gas, which creates lots of bubbles and foam that erupts like a real volcano!</p>
                                    <p style={{ marginTop: '15px' }}><strong>The Chemical Reaction:</strong><br />
                                    Baking Soda + Vinegar → Carbon Dioxide + Water + Sodium Acetate</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {volcanoTab === 'practice' && (
                        <div className="content-section active">
                            <div className="lab-container">
                                <div className="tutorial-overlay">
                                    <div className="step-counter">Step {volcanoCurrentStep} of 4</div>
                                    <div>
                                        {volcanoCurrentStep === 1 && <><strong>Welcome to the Virtual Lab! 🧪</strong><br />Click on 'Add Baking Soda' to start setting up your volcano experiment.</>}
                                        {volcanoCurrentStep === 2 && <><strong>Step 2:</strong><br />Great! Now add some vinegar to create the reaction. Click 'Add Vinegar'!</>}
                                        {volcanoCurrentStep === 3 && <><strong>Step 3:</strong><br />Perfect! Now let's mix them together and watch the magic happen! Click 'Mix & Watch!'</>}
                                        {volcanoCurrentStep === 4 && <><strong>Complete! 🎉</strong><br />🌋 AMAZING! Watch your volcano erupt! The acid and base are reacting to make carbon dioxide gas!</>}
                                    </div>
                                </div>

                                <canvas ref={volcanoCanvasRef} id="volcano-canvas" className="lab-canvas"></canvas>

                                <div className="controls-panel">
                                    <button className="control-button" onClick={addBakingSoda} disabled={volcanoCurrentStep !== 1}>
                                        Add Baking Soda
                                    </button>
                                    <button className="control-button" onClick={addVinegar} disabled={volcanoCurrentStep !== 2}>
                                        Add Vinegar
                                    </button>
                                    <button className="control-button" onClick={mixIngredients} disabled={volcanoCurrentStep !== 3}>
                                        Mix & Watch!
                                    </button>
                                    <button className="control-button" onClick={resetVolcanoExperiment}>
                                        🔄 Reset
                                    </button>
                                </div>

                                <div className="observation-panel">
                                    <h4>🔍 Your Observations:</h4>
                                    <div style={{ whiteSpace: 'pre-line' }}>{volcanoObservations}</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Hooke's Law Experiment Page */}
            {currentExperiment === 'hookes' && (
                <div id="hookes-page" className="experiment-page active" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
                    <div className="experiment-header">
                        <button className="back-button" onClick={goToIndex}>← Back to Lab</button>
                        <h1>Hooke's Law</h1>
                        <p>Spring Force and Elasticity</p>
                    </div>

                    <div className="tab-container">
                        <button
                            className={`tab-button ${hookesTab === 'theory' ? 'active' : ''}`}
                            onClick={() => showSection('hookes', 'theory')}
                        >
                            Theory
                        </button>
                        <button
                            className={`tab-button ${hookesTab === 'practice' ? 'active' : ''}`}
                            onClick={() => showSection('hookes', 'practice')}
                        >
                            Practice
                        </button>
                    </div>

                    {hookesTab === 'theory' && (
                        <div className="content-section active">
                            <div className="theory-content">
                                <div className="theory-video" onClick={() => playTheoryVideo('hookes')}>
                                    <div className="play-button">
                                        <div className="play-icon"></div>
                                    </div>
                                    <div style={{ position: 'absolute', bottom: '20px', left: '20px', fontSize: '0.9em', color: 'rgba(51,51,51,0.7)' }}>
                                        Click to watch the animated explanation!
                                    </div>
                                </div>

                                <div className="formula-display">
                                    F = -kx (Force = Spring Constant × Extension)
                                </div>

                                <div style={{ background: 'rgba(255, 255, 255, 0.15)', padding: '25px', borderRadius: '15px' }}>
                                    <h3 style={{ color: '#FFD700', marginBottom: '15px' }}>Hooke's Law</h3>
                                    <p>The force needed to extend or compress a spring is proportional to that distance. When you hang weights on a spring, it stretches predictably!</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {hookesTab === 'practice' && (
                        <div className="content-section active">
                            <div className="lab-container">
                                <div className="tutorial-overlay">
                                    <div className="step-counter">Step {hookesCurrentStep} of 5</div>
                                    <div>
                                        {hookesCurrentStep === 1 && <><strong>Welcome to Hooke's Law Lab! 🗜️</strong><br />First, let's set up the spring apparatus. Click 'Setup Spring' to begin.</>}
                                        {hookesCurrentStep === 2 && <><strong>Step 2:</strong><br />Excellent! Now measure the natural length of the spring. Click 'Measure Natural Length'.</>}
                                        {hookesCurrentStep === 3 && <><strong>Step 3:</strong><br />Good! Now add a weight to the spring. Click 'Add 50g Weight'.</>}
                                        {hookesCurrentStep === 4 && <><strong>Step 4:</strong><br />Perfect! Now measure the extension caused by the weight. Click 'Measure Extension'.</>}
                                        {hookesCurrentStep === 5 && <><strong>Complete! 🎉</strong><br />You can add more weights and take more measurements!</>}
                                    </div>
                                </div>

                                <canvas ref={hookesCanvasRef} id="hookes-canvas" className="lab-canvas"></canvas>

                                <div className="weight-display" style={{ display: hookesCurrentLoad > 0 ? 'block' : 'none' }}>
                                    Current Load: <span>{hookesCurrentLoad}g</span> | Extension: <span>{((hookesCurrentLoad * 0.0098) / 20 * 100).toFixed(2)}cm</span>
                                </div>

                                <div className="controls-panel">
                                    <button className="control-button" onClick={setupSpring} disabled={hookesCurrentStep !== 1}>
                                        Setup Spring
                                    </button>
                                    <button className="control-button" onClick={measureNaturalLength} disabled={hookesCurrentStep !== 2}>
                                        Measure Natural Length
                                    </button>
                                    <button className="control-button" onClick={addWeight} disabled={hookesCurrentStep !== 3}>
                                        Add 50g Weight
                                    </button>
                                    <button className="control-button" onClick={measureExtension} disabled={hookesCurrentStep !== 4}>
                                        Measure Extension
                                    </button>
                                    <button className="control-button" onClick={resetHookesExperiment}>
                                        🔄 Reset
                                    </button>
                                </div>

                                {hookesMeasurements.length > 0 && (
                                    <div className="measurements-table">
                                        <h4>📊 Measurements</h4>
                                        <table>
                                            <thead>
                                                <tr>
                                                    <th>Weight (g)</th>
                                                    <th>Force (N)</th>
                                                    <th>Extension (cm)</th>
                                                    <th>k = F/x (N/m)</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {hookesMeasurements.map((m, i) => (
                                                    <tr key={i}>
                                                        <td>{m.weight}</td>
                                                        <td>{m.force}</td>
                                                        <td>{m.extension}</td>
                                                        <td>{m.springConstant}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                <div className="observation-panel">
                                    <h4>🔍 Your Observations:</h4>
                                    <div style={{ whiteSpace: 'pre-line' }}>{hookesObservations}</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Ohm's Law Experiment Page */}
            {currentExperiment === 'ohms' && (
                <div id="ohms-page" className="experiment-page active" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
                    <div className="experiment-header">
                        <button className="back-button" onClick={goToIndex}>← Back to Lab</button>
                        <h1>Ohm's Law</h1>
                        <p>Electrical Circuit Analysis</p>
                    </div>

                    <div className="tab-container">
                        <button
                            className={`tab-button ${ohmsTab === 'theory' ? 'active' : ''}`}
                            onClick={() => showSection('ohms', 'theory')}
                        >
                            Theory
                        </button>
                        <button
                            className={`tab-button ${ohmsTab === 'practice' ? 'active' : ''}`}
                            onClick={() => showSection('ohms', 'practice')}
                        >
                            Practice
                        </button>
                    </div>

                    {ohmsTab === 'theory' && (
                        <div className="content-section active">
                            <div className="theory-content">
                                <div className="theory-video" onClick={() => playTheoryVideo('ohms')}>
                                    <div className="play-button">
                                        <div className="play-icon"></div>
                                    </div>
                                    <div style={{ position: 'absolute', bottom: '20px', left: '20px', fontSize: '0.9em', color: 'rgba(51,51,51,0.7)' }}>
                                        Click to watch the animated explanation!
                                    </div>
                                </div>

                                <div className="formula-display">
                                    V = I × R (Voltage = Current × Resistance)
                                </div>

                                <div style={{ background: 'rgba(255, 255, 255, 0.15)', padding: '25px', borderRadius: '15px' }}>
                                    <h3 style={{ color: '#FFD700', marginBottom: '15px' }}>Ohm's Law</h3>
                                    <p>Current through a conductor is directly proportional to voltage. Like water flowing through a pipe - more pressure means more flow!</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {ohmsTab === 'practice' && (
                        <div className="content-section active">
                            <div className="lab-container">
                                <div className="lab-canvas" id="ohms-canvas">
                                    <div className="circuit-container">
                                        <div className="battery"></div>
                                        <div className="resistor" style={{ background: getResistorColor() }}></div>
                                        <div className="circuit-wire" style={{ width: '350px', height: '4px', top: '90px', left: '90px' }}></div>
                                        <div className="circuit-wire" style={{ width: '350px', height: '4px', top: '180px', left: '90px' }}></div>
                                        <div className="circuit-wire" style={{ width: '4px', height: '90px', top: '90px', left: '90px' }}></div>
                                        <div className="circuit-wire" style={{ width: '4px', height: '90px', top: '90px', right: '90px' }}></div>
                                        <div className="current-flow" id="current-flow" style={{ display: circuitState.current ? 'block' : 'none' }}></div>
                                    </div>
                                </div>

                                <div className="controls-panel">
                                    <button className="control-button" onClick={toggleCurrent}>Toggle Current</button>
                                    <button className="control-button" onClick={changeResistance}>Change Resistor</button>
                                    <button className="control-button" onClick={resetCircuit}>Reset</button>
                                </div>

                                <div className="observation-panel">
                                    <h4>Measurements:</h4>
                                    <div>{ohmsObservations}</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Pendulum Experiment Page */}
            {currentExperiment === 'pendulum' && (
                <div id="pendulum-page" className="experiment-page active" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
                    <div className="experiment-header">
                        <button className="back-button" onClick={goToIndex}>← Back to Lab</button>
                        <h1>Simple Pendulum</h1>
                        <p>Measuring Gravity</p>
                    </div>

                    <div className="tab-container">
                        <button
                            className={`tab-button ${pendulumTab === 'theory' ? 'active' : ''}`}
                            onClick={() => showSection('pendulum', 'theory')}
                        >
                            Theory
                        </button>
                        <button
                            className={`tab-button ${pendulumTab === 'practice' ? 'active' : ''}`}
                            onClick={() => showSection('pendulum', 'practice')}
                        >
                            Practice
                        </button>
                    </div>

                    {pendulumTab === 'theory' && (
                        <div className="content-section active">
                            <div className="theory-content">
                                <div className="theory-video" onClick={() => playTheoryVideo('pendulum')}>
                                    <div className="play-button">
                                        <div className="play-icon"></div>
                                    </div>
                                    <div style={{ position: 'absolute', bottom: '20px', left: '20px', fontSize: '0.9em', color: 'rgba(51,51,51,0.7)' }}>
                                        Click to watch the animated explanation!
                                    </div>
                                </div>

                                <div className="formula-display">
                                    T = 2π√(L/g) → g = 4π²L/T²
                                </div>

                                <div style={{ background: 'rgba(255, 255, 255, 0.15)', padding: '25px', borderRadius: '15px' }}>
                                    <h3 style={{ color: '#FFD700', marginBottom: '15px' }}>Simple Pendulum</h3>
                                    <p>A pendulum's period depends on its length and gravity. By timing swings, we can calculate Earth's gravitational acceleration!</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {pendulumTab === 'practice' && (
                        <div className="content-section active">
                            <div className="lab-container">
                                <div className="lab-canvas" id="pendulum-canvas">
                                    <div className="pendulum-container">
                                        <div className="pendulum-pivot"></div>
                                        <div
                                            className="pendulum-string"
                                            id="pendulum-string"
                                            style={{ transform: `rotate(${pendulumState.angle}deg)` }}
                                        >
                                            <div className="pendulum-bob"></div>
                                        </div>
                                    </div>
                                </div>

                                <div className="controls-panel">
                                    <button className="control-button" onClick={startPendulum}>Start Swinging</button>
                                    <button className="control-button" onClick={stopPendulum}>Stop</button>
                                    <button className="control-button" onClick={measurePeriod}>Measure Period</button>
                                    <button className="control-button" onClick={resetPendulum}>Reset</button>
                                </div>

                                <div className="observation-panel">
                                    <h4>Measurements:</h4>
                                    <div>{pendulumObservations}</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default LabExperiment;