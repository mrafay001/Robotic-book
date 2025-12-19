---
sidebar_position: 4
title: Unity Visualization for Robotics
description: Understanding Unity integration and high-fidelity visualization for humanoid robotics simulation
keywords: [Unity, Visualization, Robotics, Simulation, 3D Graphics, NVIDIA Omniverse, Isaac Sim]
---

# Unity Visualization for Robotics

Unity has emerged as a powerful platform for high-fidelity visualization and simulation in robotics, particularly for humanoid robots that require photorealistic rendering and advanced graphics capabilities. This section explores how Unity can be integrated with ROS 2 and used for creating detailed visualizations and training environments.

## Unity in Robotics Context

### Why Unity for Robotics?

Unity offers several advantages for robotics visualization and simulation:

- **High-Fidelity Graphics**: Photorealistic rendering capabilities
- **Cross-Platform Deployment**: Deploy to multiple platforms and devices
- **Asset Ecosystem**: Extensive library of 3D models and environments
- **Real-Time Performance**: Optimized for real-time rendering and interaction
- **Scripting Flexibility**: C# scripting for custom behaviors and logic

### Unity vs Other Simulation Platforms

```csharp
// Unity's approach to physics simulation
public class UnityRobotController : MonoBehaviour
{
    public float moveSpeed = 5.0f;
    public float turnSpeed = 100.0f;

    void Update()
    {
        // Unity's built-in physics and input handling
        float moveInput = Input.GetAxis("Vertical");
        float turnInput = Input.GetAxis("Horizontal");

        transform.Translate(Vector3.forward * moveInput * moveSpeed * Time.deltaTime);
        transform.Rotate(Vector3.up, turnInput * turnSpeed * Time.deltaTime);
    }
}
```

## Unity Robotics Setup

### Unity Robotics Package Integration

Unity provides the Unity Robotics Package for ROS integration:

```csharp
// Example of Unity-ROS communication
using Unity.Robotics.ROSTCPConnector;
using UnityEngine;

public class UnityRobotBridge : MonoBehaviour
{
    ROSConnection ros;
    public string rosTopicName = "/unity_robot_command";

    void Start()
    {
        ros = ROSConnection.instance;
    }

    void SendRobotCommand(Vector3 position, Quaternion rotation)
    {
        // Create and send message to ROS
        var command = new UnityRobotCommandMsg
        {
            position = new Vector3Msg(position),
            rotation = new QuaternionMsg(rotation)
        };

        ros.Send(rosTopicName, command);
    }

    void OnMessageReceived(UnityRobotCommandMsg command)
    {
        // Process message from ROS
        transform.position = command.position.ToVector3();
        transform.rotation = command.rotation.ToQuaternion();
    }
}
```

### Setting Up ROS-TCP-Connector

The ROS-TCP-Connector enables communication between Unity and ROS 2:

```bash
# Install ROS-TCP-Connector in Unity
# Add to Unity project via Package Manager or manual import

# Example ROS node to communicate with Unity
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Pose

class UnityBridgeNode(Node):
    def __init__(self):
        super().__init__('unity_bridge_node')

        # Publisher to Unity
        self.unity_cmd_publisher = self.create_publisher(
            Pose, '/unity_robot_pose', 10
        )

        # Subscriber from Unity
        self.unity_feedback_sub = self.create_subscription(
            String, '/unity_feedback', self.unity_feedback_callback, 10
        )

        # Timer to send commands to Unity
        self.timer = self.create_timer(0.1, self.send_to_unity)

    def send_to_unity(self):
        pose_msg = Pose()
        pose_msg.position.x = 1.0
        pose_msg.position.y = 2.0
        pose_msg.position.z = 0.0
        self.unity_cmd_publisher.publish(pose_msg)

    def unity_feedback_callback(self, msg):
        self.get_logger().info(f'Received from Unity: {msg.data}')
```

## Creating Robot Models in Unity

### Importing Robot Models

Loading and configuring robot models in Unity:

```csharp
using UnityEngine;

public class RobotModelLoader : MonoBehaviour
{
    [Header("Robot Configuration")]
    public GameObject robotPrefab;
    public Transform robotParent;
    public bool useURDFImport = false;  // If using URDF-Importer

    [Header("Joint Configuration")]
    public Transform[] jointTransforms;
    public string[] jointNames;

    void Start()
    {
        if (robotPrefab != null)
        {
            LoadRobotModel();
        }
    }

    void LoadRobotModel()
    {
        GameObject robot = Instantiate(robotPrefab, robotParent);

        // Configure robot joints and kinematics
        ConfigureJoints(robot);

        // Initialize robot controllers
        InitializeControllers(robot);
    }

    void ConfigureJoints(GameObject robot)
    {
        // Find and store joint transforms
        jointTransforms = new Transform[robot.transform.childCount];
        jointNames = new string[robot.transform.childCount];

        int index = 0;
        foreach (Transform child in robot.transform)
        {
            jointTransforms[index] = child;
            jointNames[index] = child.name;
            index++;
        }
    }

    void InitializeControllers(GameObject robot)
    {
        // Add necessary components for robot control
        var robotController = robot.AddComponent<RobotController>();
        robotController.Initialize(jointTransforms);
    }
}
```

### Joint Control and Animation

Implementing joint control for humanoid robots:

```csharp
using UnityEngine;

public class HumanoidJointController : MonoBehaviour
{
    [System.Serializable]
    public class JointConfig
    {
        public string jointName;
        public Transform jointTransform;
        public float minAngle = -90f;
        public float maxAngle = 90f;
        public float currentAngle = 0f;
        public float maxVelocity = 90f;  // degrees per second
    }

    public JointConfig[] joints;
    public float controlUpdateRate = 50f;  // Hz

    private float lastUpdate;
    private bool[] jointLimitsEnabled = new bool[100];  // Assuming max 100 joints

    void Start()
    {
        lastUpdate = Time.time;
    }

    void Update()
    {
        float deltaTime = Time.time - lastUpdate;
        if (deltaTime >= 1f / controlUpdateRate)
        {
            UpdateJoints();
            lastUpdate = Time.time;
        }
    }

    public void SetJointAngle(int jointIndex, float angle)
    {
        if (jointIndex < joints.Length)
        {
            // Apply joint limits
            float clampedAngle = Mathf.Clamp(angle, joints[jointIndex].minAngle, joints[jointIndex].maxAngle);
            joints[jointIndex].currentAngle = clampedAngle;
        }
    }

    public void SetJointAngles(float[] angles)
    {
        for (int i = 0; i < Mathf.Min(angles.Length, joints.Length); i++)
        {
            SetJointAngle(i, angles[i]);
        }
    }

    void UpdateJoints()
    {
        foreach (var joint in joints)
        {
            if (joint.jointTransform != null)
            {
                // Apply rotation based on joint angle
                joint.jointTransform.localRotation = Quaternion.Euler(0, joint.currentAngle, 0);
            }
        }
    }

    public float[] GetCurrentJointAngles()
    {
        float[] angles = new float[joints.Length];
        for (int i = 0; i < joints.Length; i++)
        {
            angles[i] = joints[i].currentAngle;
        }
        return angles;
    }
}
```

## High-Fidelity Visualization

### Material and Shader Configuration

Creating realistic materials for robot components:

```csharp
using UnityEngine;

public class RobotMaterialManager : MonoBehaviour
{
    [Header("Material Configuration")]
    public Material metalMaterial;
    public Material rubberMaterial;
    public Material glassMaterial;
    public Material[] componentMaterials;

    [Header("Shader Properties")]
    public float metalSmoothness = 0.8f;
    public float rubberRoughness = 0.9f;
    public Color robotMainColor = Color.gray;

    void Start()
    {
        ConfigureMaterials();
    }

    void ConfigureMaterials()
    {
        if (metalMaterial != null)
        {
            metalMaterial.SetFloat("_Smoothness", metalSmoothness);
            metalMaterial.SetColor("_BaseColor", robotMainColor);
        }

        if (rubberMaterial != null)
        {
            rubberMaterial.SetFloat("_Smoothness", 1f - rubberRoughness);
            rubberMaterial.SetColor("_BaseColor", Color.black);
        }

        if (glassMaterial != null)
        {
            glassMaterial.SetFloat("_Smoothness", 0.95f);
            glassMaterial.SetColor("_BaseColor", new Color(0.8f, 0.9f, 1.0f, 0.2f));
            glassMaterial.SetFloat("_AlphaCutoff", 0.5f);
        }
    }

    public void ApplyMaterialToComponent(GameObject component, Material material)
    {
        var renderer = component.GetComponent<Renderer>();
        if (renderer != null)
        {
            renderer.material = material;
        }
    }

    public void ApplyMaterialByName(GameObject robot, string componentName, Material material)
    {
        Transform component = FindChildByName(robot.transform, componentName);
        if (component != null)
        {
            ApplyMaterialToComponent(component.gameObject, material);
        }
    }

    Transform FindChildByName(Transform parent, string name)
    {
        foreach (Transform child in parent)
        {
            if (child.name.Contains(name))
            {
                return child;
            }
            Transform found = FindChildByName(child, name);
            if (found != null)
            {
                return found;
            }
        }
        return null;
    }
}
```

### Lighting and Environment Setup

Configuring realistic lighting for humanoid robot visualization:

```csharp
using UnityEngine;

public class RobotEnvironmentSetup : MonoBehaviour
{
    [Header("Lighting Configuration")]
    public Light mainLight;
    public Light[] additionalLights;
    public GameObject environment;

    [Header("Reflection Probes")]
    public ReflectionProbe[] reflectionProbes;

    [Header("Post-Processing")]
    public bool enablePostProcessing = true;
    public float exposure = 0f;
    public float contrast = 1f;

    void Start()
    {
        SetupLighting();
        SetupEnvironment();
        SetupPostProcessing();
    }

    void SetupLighting()
    {
        if (mainLight != null)
        {
            mainLight.type = LightType.Directional;
            mainLight.intensity = 1f;
            mainLight.color = Color.white;
            mainLight.shadows = LightShadows.Soft;
            mainLight.shadowStrength = 0.8f;
        }

        // Configure additional lights
        if (additionalLights != null)
        {
            foreach (Light light in additionalLights)
            {
                if (light != null)
                {
                    light.shadows = LightShadows.Hard;
                    light.range = 10f;
                    light.intensity = 0.5f;
                }
            }
        }

        // Configure reflection probes for realistic reflections
        if (reflectionProbes != null)
        {
            foreach (ReflectionProbe probe in reflectionProbes)
            {
                probe.mode = ReflectionProbeMode.Realtime;
                probe.refreshMode = ReflectionProbeRefreshMode.OnAwake;
                probe.timeSlicingMode = ReflectionProbeTimeSlicingMode.AllFacesAtOnce;
            }
        }
    }

    void SetupEnvironment()
    {
        if (environment != null)
        {
            // Configure environment materials and lighting
            var renderers = environment.GetComponentsInChildren<Renderer>();
            foreach (var renderer in renderers)
            {
                // Apply appropriate materials for environment
                if (renderer.name.Contains("floor"))
                {
                    renderer.material.color = Color.gray;
                }
            }
        }
    }

    void SetupPostProcessing()
    {
        if (enablePostProcessing)
        {
            // Apply post-processing effects for enhanced visual quality
            // This would typically use Unity's Post-Processing Stack
            Camera.main.backgroundColor = Color.black;
        }
    }
}
```

## Sensor Simulation in Unity

### Camera Sensor Simulation

Implementing realistic camera sensors in Unity:

```csharp
using UnityEngine;

public class UnityCameraSensor : MonoBehaviour
{
    [Header("Camera Configuration")]
    public Camera sensorCamera;
    public int width = 640;
    public int height = 480;
    public float fov = 60f;
    public float nearClip = 0.1f;
    public float farClip = 100f;

    [Header("Noise Parameters")]
    public bool enableNoise = true;
    public float noiseIntensity = 0.01f;
    public float blurAmount = 0.1f;

    [Header("Output Settings")]
    public string topicName = "/unity_camera/image_raw";
    public float updateRate = 30f;  // Hz

    private RenderTexture renderTexture;
    private Texture2D outputTexture;
    private float lastUpdate;

    void Start()
    {
        InitializeCamera();
        InitializeRenderTexture();
        lastUpdate = Time.time;
    }

    void InitializeCamera()
    {
        if (sensorCamera == null)
        {
            sensorCamera = GetComponent<Camera>();
        }

        if (sensorCamera != null)
        {
            sensorCamera.fieldOfView = fov;
            sensorCamera.nearClipPlane = nearClip;
            sensorCamera.farClipPlane = farClip;
            sensorCamera.targetTexture = renderTexture;
        }
    }

    void InitializeRenderTexture()
    {
        renderTexture = new RenderTexture(width, height, 24, RenderTextureFormat.ARGB32);
        renderTexture.Create();

        outputTexture = new Texture2D(width, height, TextureFormat.RGB24, false);
    }

    void Update()
    {
        float deltaTime = Time.time - lastUpdate;
        if (deltaTime >= 1f / updateRate)
        {
            CaptureImage();
            lastUpdate = Time.time;
        }
    }

    void CaptureImage()
    {
        if (sensorCamera != null)
        {
            RenderTexture.active = renderTexture;
            sensorCamera.Render();

            // Read pixels from render texture
            outputTexture.ReadPixels(new Rect(0, 0, width, height), 0, 0);
            outputTexture.Apply();

            // Apply noise if enabled
            if (enableNoise)
            {
                ApplyNoiseToTexture(outputTexture);
            }

            // Convert to ROS message and publish
            PublishCameraImage(outputTexture);
        }
    }

    void ApplyNoiseToTexture(Texture2D texture)
    {
        Color[] pixels = texture.GetPixels();

        for (int i = 0; i < pixels.Length; i++)
        {
            float noise = Random.Range(-noiseIntensity, noiseIntensity);
            pixels[i] = new Color(
                Mathf.Clamp01(pixels[i].r + noise),
                Mathf.Clamp01(pixels[i].g + noise),
                Mathf.Clamp01(pixels[i].b + noise),
                pixels[i].a
            );
        }

        texture.SetPixels(pixels);
        texture.Apply();
    }

    void PublishCameraImage(Texture2D imageTexture)
    {
        // Convert Unity texture to ROS image message format
        // This would typically use the ROS-TCP-Connector to send the image data
        Debug.Log($"Publishing camera image to {topicName}");
    }

    void OnDestroy()
    {
        if (renderTexture != null)
        {
            renderTexture.Release();
        }
    }
}
```

### LiDAR Simulation in Unity

Implementing LiDAR sensor simulation:

```csharp
using UnityEngine;

public class UnityLidarSensor : MonoBehaviour
{
    [Header("Lidar Configuration")]
    public int horizontalSamples = 360;
    public int verticalSamples = 16;
    public float minAngle = -Mathf.PI;
    public float maxAngle = Mathf.PI;
    public float minRange = 0.1f;
    public float maxRange = 20f;
    public float updateRate = 10f;

    [Header("Raycast Settings")]
    public LayerMask detectionLayer;
    public float noiseStdDev = 0.01f;

    [Header("Output Settings")]
    public string topicName = "/unity_lidar/scan";

    private float[] ranges;
    private float[] intensities;
    private float lastUpdate;

    void Start()
    {
        InitializeLidar();
        lastUpdate = Time.time;
    }

    void InitializeLidar()
    {
        int totalSamples = horizontalSamples * verticalSamples;
        ranges = new float[totalSamples];
        intensities = new float[totalSamples];

        for (int i = 0; i < totalSamples; i++)
        {
            ranges[i] = maxRange;  // Initialize with max range
            intensities[i] = 1.0f;
        }
    }

    void Update()
    {
        float deltaTime = Time.time - lastUpdate;
        if (deltaTime >= 1f / updateRate)
        {
            ScanEnvironment();
            lastUpdate = Time.time;
        }
    }

    void ScanEnvironment()
    {
        int index = 0;
        float hStep = (maxAngle - minAngle) / horizontalSamples;
        float vStep = (2 * Mathf.PI) / verticalSamples;

        for (int h = 0; h < horizontalSamples; h++)
        {
            for (int v = 0; v < verticalSamples; v++)
            {
                float hAngle = minAngle + h * hStep;
                float vAngle = v * vStep;

                // Calculate ray direction
                Vector3 direction = CalculateLidarDirection(hAngle, vAngle);

                // Perform raycast
                RaycastHit hit;
                if (Physics.Raycast(transform.position, direction, out hit, maxRange, detectionLayer))
                {
                    float distance = hit.distance;
                    // Add noise to distance measurement
                    distance += RandomGaussianNoise() * noiseStdDev;
                    ranges[index] = Mathf.Clamp(distance, minRange, maxRange);
                    intensities[index] = CalculateIntensity(hit);
                }
                else
                {
                    ranges[index] = maxRange;
                    intensities[index] = 0f;
                }

                index++;
            }
        }

        PublishLidarData();
    }

    Vector3 CalculateLidarDirection(float hAngle, float vAngle)
    {
        // Convert spherical coordinates to Cartesian
        Vector3 direction = new Vector3(
            Mathf.Cos(vAngle) * Mathf.Sin(hAngle),
            Mathf.Sin(vAngle) * Mathf.Sin(hAngle),
            Mathf.Cos(hAngle)
        );

        // Transform to world space
        return transform.TransformDirection(direction);
    }

    float CalculateIntensity(RaycastHit hit)
    {
        // Calculate intensity based on surface properties
        // This is a simplified model - real LiDAR considers reflectivity, angle, etc.
        float baseIntensity = 1.0f;
        float distanceFactor = 1.0f / (1.0f + 0.1f * hit.distance + 0.01f * hit.distance * hit.distance);
        return baseIntensity * distanceFactor;
    }

    float RandomGaussianNoise()
    {
        // Box-Muller transform for Gaussian noise
        float u1 = Random.value;
        float u2 = Random.value;
        if (u1 < 1e-6f) u1 = 1e-6f;
        return Mathf.Sqrt(-2.0f * Mathf.Log(u1)) * Mathf.Cos(2.0f * Mathf.PI * u2);
    }

    void PublishLidarData()
    {
        // Send ranges and intensities to ROS via TCP connector
        Debug.Log($"Publishing LiDAR data to {topicName} with {ranges.Length} samples");
    }
}
```

## NVIDIA Isaac Integration

### Isaac Sim Overview

NVIDIA Isaac Sim provides advanced simulation capabilities specifically for robotics:

```python
# Example of Isaac Sim Python API usage
import omni
from pxr import Gf, UsdGeom
import carb

class IsaacSimRobotController:
    def __init__(self):
        self.world = None
        self.robot = None

    def setup_world(self):
        # Initialize Isaac Sim world
        self.world = omni.isaac.core.utils.world.World()

        # Add ground plane
        omni.isaac.core.utils.prims.create_prim(
            prim_path="/World/ground_plane",
            prim_type="Plane",
            position=[0, 0, 0],
            scale=[10, 10, 1]
        )

        # Add lighting
        omni.isaac.core.utils.prims.create_prim(
            prim_path="/World/Light",
            prim_type="DistantLight",
            position=[0, 0, 10],
            orientation=[0.707, 0, 0, 0.707]
        )

    def load_robot(self, robot_usd_path):
        # Load robot from USD file
        self.robot = self.world.scene.add(
            omni.isaac.core.robots.franka.franka.Franka(
                prim_path="/World/Robot",
                name="my_robot",
                usd_path=robot_usd_path
            )
        )

    def run_simulation(self):
        # Reset and step through simulation
        self.world.reset()

        for i in range(1000):
            if i % 100 == 0:
                print(f"Simulation step: {i}")

            # Perform robot control here
            self.robot.get_articulation_controller().apply_efforts([0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1])

            self.world.step(render=True)
```

### Synthetic Data Generation

Using Unity for synthetic data generation:

```csharp
using UnityEngine;
using System.Collections.Generic;

public class SyntheticDataGenerator : MonoBehaviour
{
    [Header("Synthetic Data Settings")]
    public bool generateTrainingData = true;
    public string datasetPath = "Assets/Datasets/";
    public int samplesPerScene = 1000;

    [Header("Domain Randomization")]
    public bool enableDomainRandomization = true;
    public Color[] randomColors;
    public Material[] randomMaterials;
    public float lightingVariation = 0.5f;

    [Header("Label Generation")]
    public bool generateSemanticLabels = true;
    public bool generateDepthMaps = true;
    public bool generateInstanceMasks = true;

    private int currentSample = 0;
    private List<GameObject> sceneObjects;

    void Start()
    {
        sceneObjects = new List<GameObject>();
        StartCoroutine(GenerateDataset());
    }

    IEnumerator GenerateDataset()
    {
        for (int i = 0; i < samplesPerScene; i++)
        {
            if (enableDomainRandomization)
            {
                ApplyDomainRandomization();
            }

            yield return new WaitForEndOfFrame();

            if (generateTrainingData)
            {
                CaptureTrainingSample();
            }

            currentSample++;
            yield return new WaitForSeconds(0.1f); // Small delay between samples
        }
    }

    void ApplyDomainRandomization()
    {
        // Randomize lighting
        if (Camera.main != null)
        {
            float variation = Random.Range(-lightingVariation, lightingVariation);
            Camera.main.GetComponent<Light>().intensity = 1f + variation;
        }

        // Randomize materials
        foreach (GameObject obj in sceneObjects)
        {
            var renderer = obj.GetComponent<Renderer>();
            if (renderer != null && randomMaterials.Length > 0)
            {
                int randomIndex = Random.Range(0, randomMaterials.Length);
                renderer.material = randomMaterials[randomIndex];
            }
        }
    }

    void CaptureTrainingSample()
    {
        // Capture RGB image
        Texture2D rgbImage = CaptureCameraImage(Camera.main);

        // Generate semantic segmentation
        if (generateSemanticLabels)
        {
            Texture2D semanticLabels = GenerateSemanticLabels();
            SaveImage(semanticLabels, $"semantic_{currentSample}.png");
        }

        // Generate depth map
        if (generateDepthMaps)
        {
            Texture2D depthMap = GenerateDepthMap();
            SaveImage(depthMap, $"depth_{currentSample}.png");
        }

        // Save RGB image
        SaveImage(rgbImage, $"rgb_{currentSample}.png");

        Debug.Log($"Captured training sample {currentSample}");
    }

    Texture2D CaptureCameraImage(Camera camera)
    {
        RenderTexture currentRT = RenderTexture.active;
        RenderTexture.active = camera.targetTexture;

        camera.Render();

        Texture2D image = new Texture2D(camera.targetTexture.width, camera.targetTexture.height, TextureFormat.RGB24, false);
        image.ReadPixels(new Rect(0, 0, camera.targetTexture.width, camera.targetTexture.height), 0, 0);
        image.Apply();

        RenderTexture.active = currentRT;
        return image;
    }

    Texture2D GenerateSemanticLabels()
    {
        // Generate semantic segmentation using object colors or tags
        Texture2D semanticMap = new Texture2D(Screen.width, Screen.height, TextureFormat.RGB24, false);

        // This would typically use a special shader or render pass
        // to assign unique colors to different object classes
        for (int x = 0; x < Screen.width; x++)
        {
            for (int y = 0; y < Screen.height; y++)
            {
                // Assign color based on object class
                Color classColor = GetObjectClassColor(x, y);
                semanticMap.SetPixel(x, y, classColor);
            }
        }

        semanticMap.Apply();
        return semanticMap;
    }

    Color GetObjectClassColor(int x, int y)
    {
        // Raycast to determine object class at pixel location
        Ray ray = Camera.main.ScreenPointToRay(new Vector3(x, y));
        RaycastHit hit;

        if (Physics.Raycast(ray, out hit))
        {
            // Return color based on object tag or class
            string tag = hit.collider.tag;
            switch (tag)
            {
                case "Robot": return Color.red;
                case "Obstacle": return Color.blue;
                case "Ground": return Color.green;
                default: return Color.black;
            }
        }

        return Color.black;
    }

    void SaveImage(Texture2D image, string filename)
    {
        byte[] bytes = image.EncodeToPNG();
        string path = System.IO.Path.Combine(datasetPath, filename);
        System.IO.File.WriteAllBytes(path, bytes);
    }
}
```

## Performance Optimization

### Unity Performance Best Practices

Optimizing Unity for real-time robotics simulation:

```csharp
using UnityEngine;
using System.Collections.Generic;

public class UnityRoboticsPerformanceOptimizer : MonoBehaviour
{
    [Header("LOD Settings")]
    public bool enableLOD = true;
    public float lodDistance = 10f;

    [Header("Occlusion Culling")]
    public bool enableOcclusionCulling = true;

    [Header("Texture Streaming")]
    public bool enableTextureStreaming = true;
    public float textureQuality = 1.0f;

    [Header("Physics Optimization")]
    public int maxPhysicsSubsteps = 1;
    public float fixedTimestep = 0.02f;

    [Header("Renderer Optimization")]
    public int maxVisibleRobots = 10;
    public List<Renderer> robotRenderers;

    void Start()
    {
        OptimizePerformance();
    }

    void OptimizePerformance()
    {
        // Set quality settings for robotics simulation
        QualitySettings.vSyncCount = 0;  // Disable VSync for consistent frame rate
        Application.targetFrameRate = 60;  // Target 60 FPS

        // Configure physics settings
        Time.fixedDeltaTime = fixedTimestep;
        Time.maximumDeltaTime = fixedTimestep * 2;

        // Configure physics engine
        Physics.defaultSolverIterations = 6;  // Reduce for performance
        Physics.defaultSolverVelocityIterations = 1;

        // Enable occlusion culling if available
        if (enableOcclusionCulling)
        {
            // This should be configured in Unity Editor
            Debug.Log("Occlusion culling enabled - configure in Unity Editor");
        }

        // Configure texture streaming
        if (enableTextureStreaming)
        {
            QualitySettings.streamingMipmapsActive = true;
            QualitySettings.streamingMipmapsMaxLevelReduction = 2;
            QualitySettings.streamingMipmapsRenderersPerFrame = 512;
        }
    }

    public void SetRobotVisibility(GameObject robot, bool visible)
    {
        var renderers = robot.GetComponentsInChildren<Renderer>();
        foreach (var renderer in renderers)
        {
            renderer.enabled = visible;
        }
    }

    public void OptimizeRobotRendering()
    {
        // Only render robots within visibility range
        foreach (var renderer in robotRenderers)
        {
            if (renderer != null)
            {
                float distance = Vector3.Distance(renderer.transform.position, Camera.main.transform.position);
                renderer.enabled = distance < lodDistance;
            }
        }
    }

    void Update()
    {
        // Dynamic optimization based on performance
        OptimizeRobotRendering();
    }
}
```

## Integration with ROS 2

### ROS 2 Communication Patterns

Establishing communication between Unity and ROS 2:

```csharp
using Unity.Robotics.ROSTCPConnector;
using UnityEngine;
using System.Collections.Generic;

public class UnityROS2Bridge : MonoBehaviour
{
    [Header("ROS 2 Configuration")]
    public string rosMasterUri = "127.0.0.1";
    public int rosPort = 10000;

    [Header("Robot Control Topics")]
    public string jointStateTopic = "/joint_states";
    public string cmdVelTopic = "/cmd_vel";
    public string robotStateTopic = "/robot_state";

    private ROSConnection ros;
    private Dictionary<string, object> robotState;
    private float lastUpdate;

    void Start()
    {
        // Initialize ROS connection
        ros = ROSConnection.instance;
        ros.RegisterPublisher<sensor_msgs.msg.JointState>(jointStateTopic);
        ros.RegisterSubscriber<nav_msgs.msg.Odometry>(robotStateTopic, OnRobotStateReceived);

        robotState = new Dictionary<string, object>();
        lastUpdate = Time.time;
    }

    void Update()
    {
        // Periodically send robot state to ROS
        float deltaTime = Time.time - lastUpdate;
        if (deltaTime >= 0.1f)  // 10 Hz update rate
        {
            PublishRobotState();
            lastUpdate = Time.time;
        }
    }

    void PublishRobotState()
    {
        // Create and publish joint state message
        var jointState = new sensor_msgs.msg.JointState();
        jointState.name = new List<string> { "joint1", "joint2", "joint3" };
        jointState.position = new List<double> { 0.1, 0.2, 0.3 };
        jointState.velocity = new List<double> { 0.0, 0.0, 0.0 };
        jointState.effort = new List<double> { 0.0, 0.0, 0.0 };
        jointState.header.stamp = new builtin_interfaces.msg.Time();
        jointState.header.frame_id = "base_link";

        ros.Publish(jointStateTopic, jointState);
    }

    void OnRobotStateReceived(nav_msgs.msg.Odometry msg)
    {
        // Process robot state from ROS
        Vector3 position = new Vector3(
            (float)msg.pose.pose.position.x,
            (float)msg.pose.pose.position.y,
            (float)msg.pose.pose.position.z
        );

        Quaternion rotation = new Quaternion(
            (float)msg.pose.pose.orientation.x,
            (float)msg.pose.pose.orientation.y,
            (float)msg.pose.pose.orientation.z,
            (float)msg.pose.pose.orientation.w
        );

        // Update Unity robot position and rotation
        transform.position = position;
        transform.rotation = rotation;
    }

    public void SendVelocityCommand(float linearX, float angularZ)
    {
        // Send velocity command to ROS
        var twist = new geometry_msgs.msg.Twist();
        twist.linear = new geometry_msgs.msg.Vector3 { x = linearX, y = 0, z = 0 };
        twist.angular = new geometry_msgs.msg.Vector3 { x = 0, y = 0, z = angularZ };

        ros.Publish(cmdVelTopic, twist);
    }
}
```

## Learning Outcomes for Instructors

### Module Learning Outcomes
By the end of this section, students will be able to:
- Set up Unity for robotics visualization and simulation
- Integrate Unity with ROS 2 using TCP communication
- Create realistic robot models and sensor simulations in Unity
- Implement performance optimization techniques for real-time simulation

### Assessment Guidelines
- **Knowledge Assessment**: Students explain Unity's role in robotics simulation
- **Application Assessment**: Students create a Unity scene with robot visualization
- **Integration Assessment**: Students connect Unity to ROS 2 and exchange messages

### Curriculum Planning Resources
- **Prerequisites**: Basic Unity and C# programming knowledge
- **Duration**: 4-5 hours for complete understanding
- **Instructor Notes**: Ensure access to Unity Pro license for advanced features

## Summary

**Topic**: Unity Visualization for Robotics
**Key Concepts**: Unity Integration, ROS Communication, High-Fidelity Graphics, Sensor Simulation
**Technical Elements**: Robot Models, Materials, Lighting, Performance Optimization
**Integration**: ROS-TCP-Connector, Isaac Sim, Synthetic Data Generation
**Learning Objectives**: Set up Unity, Integrate with ROS, Create Visualizations, Optimize Performance
**Target Audience**: Students learning Unity for robotics applications
**Assessment Methods**: Knowledge, Application, and Integration assessments
**Duration**: 4-5 hours