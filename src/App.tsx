"use client";
import { useState } from "react";
import {
  CameraControls,
  Environment,
  Fbo,
  shaderMaterial,
  useCubeTexture,
  useGLTF,
} from "@react-three/drei";
import "./App.css";
import { Canvas, extend, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const ColorShiftMaterial = shaderMaterial(
  { time: 0, color: new THREE.Color(0.2, 0.0, 0.1), envMapF: null },
  // vertex shader
  /*glsl*/ `
    varying vec2 vUv;
		out vec3 vReflect;

    void main() {
      vUv = uv;

    	vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    	vec3 worldNormal = normalize(mat3(modelMatrix) * normal);


      vec3 incident = normalize(worldPosition.xyz - cameraPosition);
      vReflect = reflect(incident, worldNormal);

      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // fragment shader
  /*glsl*/ `
    uniform float time;
    uniform vec3 color;
    varying vec2 vUv;
		uniform samplerCube envMapF;
		in vec3 vReflect;

    void main() {
      float iterations = 5.0;
      float k = mod(vUv.y * iterations, 1.0);

      vec3 c1 = vec3(1.0, 0.0, 0.0);
      vec3 c2 = vec3(0.0, 1.0, 0.0);
      vec3 c; 

      float reflectFactor = 0.2;

      if (k > 0.5) { 
        c = c1;
      } else { 
        c = c2;
        reflectFactor = .7;
      }

      

      // gl_FragColor.rgba = vec4(c, 1.0);

      vec3 reflectColor = textureCube(envMapF, normalize(vReflect)).rgb;
      vec3 finalColor = mix(reflectColor, c,  reflectFactor);
      gl_FragColor = vec4(finalColor, 1.0);

    }
  `,
);

extend({ ColorShiftMaterial });

function App() {
  const [count, setCount] = useState(0);

  return (
    <div style={{ height: "100dvh", width: "100dvw" }}>
      <Scene></Scene>
    </div>
  );
}

export default App;

const Scene = () => {
  return (
    <Canvas>
      <Environment preset="forest" />
      <CameraControls />
      <Model />
    </Canvas>
  );
};

export function Model() {
  const { nodes, materials } = useGLTF("/ball_ornament.glb");
  const [time, setTime] = useState(1);
  const envMap = useCubeTexture(
    ["px.png", "nx.png", "py.png", "ny.png", "pz.png", "nz.png"],
    { path: "cube/" },
  );

  useFrame(({ clock }) => {
    setTime(() => clock.elapsedTime * 2);
  });
  return (
    <group dispose={null}>
      <mesh
        castShadow
        receiveShadow
        // @ts-expect-error -- type def
        geometry={nodes.Ball.geometry}
      >
        {/*
        <meshPhysicalMaterial color="#cff" roughness={0} />
        */}
        <colorShiftMaterial color="hotpink" time={time} envMapF={envMap} />
      </mesh>
      <mesh
        castShadow
        receiveShadow
        // @ts-expect-error -- type def
        geometry={nodes.Circle.geometry}
        material={materials.Tip}
        position={[-0.031, 2.213, 0.007]}
        rotation={[0, 0, 0.311]}
      />
      <mesh
        castShadow
        receiveShadow
        // @ts-expect-error -- type def
        geometry={nodes.Tip.geometry}
        material={materials.Tip}
      />
    </group>
  );
}

useGLTF.preload("/Ball_Ornament.glb");
