import {Asset, Main, PerspectiveCameraAuto} from '@three.ez/main';
import { DirectionalLight, Fog, HemisphereLight, Matrix4, Mesh,MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry,  Scene, Vector3} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { InstancedMesh2 } from '../src/index.js';


const camera = new PerspectiveCameraAuto(50, 0.1, 100);
const scene = new Scene();
const main = new Main();
main.createView({ scene, camera, enabled: false, backgroundColor: 0x99ddff });

const glb = await Asset.load(GLTFLoader, 'examples/model.glb');
const soldierGroup = glb.scene.children[0];
const soldierScale = soldierGroup.scale.x;
const dummy = soldierGroup.children[0];
soldierGroup.children[1].visible = false;
dummy.removeFromParent();

const geometry = dummy.geometry;

const count = 200;

const materials = [
    new MeshBasicMaterial({ color: 'red' }),
    new MeshBasicMaterial({ color: 'blue' }),

];


const soldiers = new InstancedMesh2(
    dummy.geometry,
    materials,// new MeshBasicMaterial({ color: 'red' })
    {capacity: count, createEntities: true}
);
// soldiers.initSkeleton(dummy.skeleton)

soldiers.addInstances(count, (obj, index) => {
    obj.position.set(Math.random() * 10 - 5, 0, Math.random() * -10 + 5).divideScalar(soldierScale);
    // obj.color = `hsl(${Math.random() * 360}, 50%, 75%)`;
    obj.time = 0;
    obj.offset = Math.random() * 5;
    obj.speed = Math.random() * 0.5 + 1;
});


let delta = 0;
let total = 0;
const radiusMovement = 15;
const invMatrixWorld = new Matrix4();
const cameraLocalPosition = new Vector3();
scene.on('animate', (e) => {
    delta = e.delta;
    total = e.total;
    const time = e.total * 2 + 30;
    camera.position.set(20, 10, 0);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    invMatrixWorld.copy(soldiers.matrixWorld).invert();
    cameraLocalPosition.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(invMatrixWorld);
});


const hemi = new HemisphereLight(0x99ddff, 0x669933, 5);
const dirLight = new DirectionalLight('white', 5);
const ground = new Mesh(new PlaneGeometry(200, 200), new MeshStandardMaterial({ color: 0x082000 }));
ground.rotation.x = -Math.PI / 2;

soldierGroup.add(soldiers);
scene.add(hemi, dirLight, glb.scene, ground);
scene.fog = new Fog(0x99ddff, 90, 100);
