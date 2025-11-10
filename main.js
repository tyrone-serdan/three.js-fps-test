import * as THREE from "three";
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { MTLLoader } from "three/addons/loaders/MTLLoader.js";
import { PointerLockControls } from "three/examples/jsm/controls/PointerLockControls.js";

let gun;

function main() {
	const canvas = document.querySelector("#c");
	const renderer = new THREE.WebGLRenderer({ antialias: true, canvas });
	renderer.setPixelRatio(window.devicePixelRatio);
	renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

	const camera = new THREE.PerspectiveCamera(
		75,
		canvas.clientWidth / canvas.clientHeight,
		0.1,
		1000
	);
	camera.position.set(0, 2, 5);

	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0x87ceeb);

	const controls = new PointerLockControls(camera, document.body);
	document.addEventListener("click", () => controls.lock());
	// scene.add(controls);

	const light = new THREE.DirectionalLight(0xffffff, 3);
	light.position.set(1, 3, 2);
	scene.add(light);

	// Ground
	const planeSize = 40;
	const loader = new THREE.TextureLoader();
	const texture = loader.load("https://threejs.org/manual/examples/resources/images/checker.png");
	texture.wrapS = THREE.RepeatWrapping;
	texture.wrapT = THREE.RepeatWrapping;
	texture.magFilter = THREE.NearestFilter;
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.repeat.set(planeSize / 2, planeSize / 2);

	const planeGeo = new THREE.PlaneGeometry(planeSize, planeSize);
	const planeMat = new THREE.MeshPhongMaterial({ map: texture, side: THREE.DoubleSide });
	const ground = new THREE.Mesh(planeGeo, planeMat);
	ground.rotation.x = -Math.PI / 2;
	scene.add(ground);

	const objLoader = new OBJLoader();
	const mtlLoader = new MTLLoader();

	const gunHolder = new THREE.Object3D();
	scene.add(gunHolder);

	mtlLoader.load("ak-74/PSX_AK-74.mtl", (mtl) => {
		mtl.preload();
		objLoader.setMaterials(mtl);
		objLoader.load("ak-74/PSX_AK-74.obj", (root) => {
			scene.add(root);

			gun = root;
			gun.rotateY(Math.PI);

			gunHolder.add(gun);
		});
	});

	const keys = {};
	const velocity = new THREE.Vector3();
	const direction = new THREE.Vector3();
	document.addEventListener("keydown", (e) => (keys[e.code] = true));
	document.addEventListener("keyup", (e) => (keys[e.code] = false));


	function animate() {
		requestAnimationFrame(animate);

		let cameraRot = camera.rotation.y;

		if (controls.isLocked) {
			const speed = 0.1;

			direction.set(0, 0, 0);
			if (keys["KeyW"]) direction.z += 1;
			if (keys["KeyS"]) direction.z -= 1;
			if (keys["KeyA"]) direction.x -= 1;
			if (keys["KeyD"]) direction.x += 1;

			direction.normalize();
			velocity.copy(direction).multiplyScalar(speed);

			controls.moveRight(velocity.x);
			controls.moveForward(velocity.z);

			gunHolder.position.copy(camera.position);
			gunHolder.quaternion.copy(camera.quaternion);
			gunHolder.translateX(0.35);
			gunHolder.translateY(-0.25);
			gunHolder.translateZ(-0.4);

			// gun.rotation.y = -camera.rotation.y;
			// gun.position.set(camera.position.x - 0.125, camera.position.y - 0.25, camera.position.z - 0.3)
		}

		renderer.render(scene, camera);
	}

	animate();
}

main();
