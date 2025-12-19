---
sidebar_position: 2
title: Gazebo Basics for Humanoid Robots
description: Understanding Gazebo simulation environment and its application to humanoid robotics
keywords: [Gazebo, Simulation, Physics, Robotics, Humanoid Robots, SDF, World Files]
---

# Gazebo Basics for Humanoid Robots

Gazebo is the premier simulation environment for robotics, providing realistic physics simulation, high-quality graphics, and seamless integration with ROS 2. For humanoid robots, Gazebo offers the essential tools to test locomotion, manipulation, and interaction behaviors in a safe, controlled environment.

## Getting Started with Gazebo

### Installation and Setup

Gazebo Classic (Gazebo 11) and Gazebo Garden (Gazebo 12+) both work with ROS 2:

```bash
# Install Gazebo for ROS 2 Humble
sudo apt update
sudo apt install ros-humble-gazebo-ros-pkgs ros-humble-gazebo-ros2-control ros-humble-gazebo-dev

# Launch Gazebo standalone
gazebo

# Or launch with a specific world file
gazebo /path/to/world_file.world
```

### Basic Gazebo Concepts

Gazebo uses the SDF (Simulation Description Format) to define worlds, models, and their properties:

```xml
<!-- Example SDF world file -->
<sdf version="1.7">
  <world name="humanoid_world">
    <!-- Physics engine configuration -->
    <physics type="ode">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1.0</real_time_factor>
      <real_time_update_rate>1000</real_time_update_rate>
      <gravity>0 0 -9.8</gravity>
    </physics>

    <!-- Include ground plane -->
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <!-- Include sun for lighting -->
    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Custom humanoid robot model -->
    <model name="humanoid_robot">
      <pose>0 0 1 0 0 0</pose>
      <link name="base_link">
        <visual name="visual">
          <geometry>
            <box size="0.1 0.1 0.1"/>
          </geometry>
        </visual>
        <collision name="collision">
          <geometry>
            <box size="0.1 0.1 0.1"/>
          </geometry>
        </collision>
        <inertial>
          <mass>1.0</mass>
          <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.001" iyz="0" izz="0.001"/>
        </inertial>
      </link>
    </model>
  </world>
</sdf>
```

## Gazebo World Design for Humanoids

### Creating Humanoid-Friendly Environments

Designing worlds that are appropriate for humanoid robots requires consideration of:

```xml
<!-- Example humanoid-friendly world -->
<sdf version="1.7">
  <world name="humanoid_training_world">
    <physics type="ode">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1.0</real_time_factor>
    </physics>

    <!-- Ground plane with appropriate friction -->
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <!-- Add friction properties for walking -->
    <surface>
      <friction>
        <ode>
          <mu>1.0</mu>
          <mu2>1.0</mu2>
          <fdir1>0 0 1</fdir1>
          <slip1>0</slip1>
          <slip2>0</slip2>
        </ode>
      </friction>
    </surface>

    <!-- Lighting -->
    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Add obstacles for navigation training -->
    <model name="obstacle_1" static="true">
      <pose>2 0 0.5 0 0 0</pose>
      <link name="link">
        <visual name="visual">
          <geometry>
            <box size="0.5 0.5 1.0"/>
          </geometry>
        </visual>
        <collision name="collision">
          <geometry>
            <box size="0.5 0.5 1.0"/>
          </geometry>
        </collision>
      </link>
    </model>

    <!-- Add ramps for walking training -->
    <model name="ramp" static="true">
      <pose>4 0 0 0 0 0</pose>
      <link name="link">
        <visual name="visual">
          <geometry>
            <mesh filename="ramp.dae"/>
          </geometry>
        </visual>
        <collision name="collision">
          <geometry>
            <mesh filename="ramp.dae"/>
          </geometry>
        </collision>
      </link>
    </model>
  </world>
</sdf>
```

### Terrain and Surface Considerations

Humanoid robots need varied terrain for comprehensive testing:

```xml
<!-- Different surface types for training -->
<world name="terrain_world">
  <!-- Grass surface -->
  <model name="grass_surface" static="true">
    <pose>0 0 0 0 0 0</pose>
    <link name="link">
      <visual name="visual">
        <geometry>
          <box size="10 10 0.1"/>
        </geometry>
        <material>
          <script>
            <uri>file://media/materials/scripts/gazebo.material</uri>
            <name>Gazebo/LightGreen</name>
          </script>
        </material>
      </visual>
      <collision name="collision">
        <geometry>
          <box size="10 10 0.1"/>
        </geometry>
      </collision>
      <surface>
        <friction>
          <ode>
            <mu>0.8</mu>
            <mu2>0.8</mu2>
          </ode>
        </friction>
      </surface>
    </link>
  </model>

  <!-- Concrete surface -->
  <model name="concrete_surface" static="true">
    <pose>0 12 0 0 0 0</pose>
    <link name="link">
      <visual name="visual">
        <geometry>
          <box size="10 10 0.1"/>
        </geometry>
        <material>
          <script>
            <uri>file://media/materials/scripts/gazebo.material</uri>
            <name>Gazebo/Grey</name>
          </script>
        </material>
      </visual>
      <collision name="collision">
        <geometry>
          <box size="10 10 0.1"/>
        </geometry>
      </collision>
      <surface>
        <friction>
          <ode>
            <mu>0.9</mu>
            <mu2>0.9</mu2>
          </ode>
        </friction>
      </surface>
    </link>
  </model>
</world>
```

## Model Creation for Humanoid Robots

### SDF Model Structure

A humanoid robot model in SDF follows a hierarchical structure:

```xml
<sdf version="1.7">
  <model name="humanoid_robot">
    <!-- Base link -->
    <link name="base_link">
      <pose>0 0 1.0 0 0 0</pose>
      <inertial>
        <mass>10.0</mass>
        <inertia ixx="0.4" ixy="0" ixz="0" iyy="0.4" iyz="0" izz="0.2"/>
      </inertial>
      <visual name="visual">
        <geometry>
          <box size="0.1 0.1 0.1"/>
        </geometry>
      </visual>
      <collision name="collision">
        <geometry>
          <box size="0.1 0.1 0.1"/>
        </geometry>
      </collision>
    </link>

    <!-- Torso -->
    <link name="torso">
      <inertial>
        <mass>5.0</mass>
        <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.05"/>
      </inertial>
      <visual name="visual">
        <geometry>
          <box size="0.3 0.2 0.4"/>
        </geometry>
      </visual>
      <collision name="collision">
        <geometry>
          <box size="0.3 0.2 0.4"/>
        </geometry>
      </collision>
    </link>

    <joint name="torso_joint" type="fixed">
      <parent>base_link</parent>
      <child>torso</child>
      <pose>0 0 0.05 0 0 0</pose>
    </joint>

    <!-- Head -->
    <link name="head">
      <inertial>
        <mass>1.0</mass>
        <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.001" iyz="0" izz="0.001"/>
      </inertial>
      <visual name="visual">
        <geometry>
          <sphere radius="0.1"/>
        </geometry>
      </visual>
      <collision name="collision">
        <geometry>
          <sphere radius="0.1"/>
        </geometry>
      </collision>
    </link>

    <joint name="head_joint" type="revolute">
      <parent>torso</parent>
      <child>head</child>
      <pose>0 0 0.25 0 0 0</pose>
      <axis>
        <xyz>0 1 0</xyz>
        <limit>
          <lower>-1.57</lower>
          <upper>1.57</upper>
          <effort>10</effort>
          <velocity>1</velocity>
        </limit>
      </axis>
    </joint>
  </model>
</sdf>
```

### Joint Configuration for Humanoid Locomotion

Proper joint configuration is critical for realistic humanoid movement:

```xml
<!-- Example of leg joints for bipedal locomotion -->
<model name="humanoid_robot">
  <!-- Left leg -->
  <link name="left_thigh">
    <inertial>
      <mass>2.0</mass>
      <inertia ixx="0.02" ixy="0" ixz="0" iyy="0.02" iyz="0" izz="0.001"/>
    </inertial>
    <visual name="visual">
      <geometry>
        <cylinder length="0.4" radius="0.05"/>
      </geometry>
    </visual>
    <collision name="collision">
      <geometry>
        <cylinder length="0.4" radius="0.05"/>
      </geometry>
    </collision>
  </link>

  <joint name="left_hip_joint" type="revolute">
    <parent>torso</parent>
    <child>left_thigh</child>
    <pose>-0.1 -0.08 -0.2 0 0 0</pose>
    <axis>
      <xyz>1 0 0</xyz> <!-- Hip pitch -->
      <limit>
        <lower>-1.57</lower>
        <upper>1.57</upper>
        <effort>50</effort>
        <velocity>2</velocity>
      </limit>
    </axis>
  </joint>

  <link name="left_shin">
    <inertial>
      <mass>1.5</mass>
      <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.001"/>
    </inertial>
    <visual name="visual">
      <geometry>
        <cylinder length="0.4" radius="0.04"/>
      </geometry>
    </visual>
    <collision name="collision">
      <geometry>
        <cylinder length="0.4" radius="0.04"/>
      </geometry>
    </collision>
  </link>

  <joint name="left_knee_joint" type="revolute">
    <parent>left_thigh</parent>
    <child>left_shin</child>
    <pose>0 0 -0.4 0 0 0</pose>
    <axis>
      <xyz>1 0 0</xyz> <!-- Knee pitch -->
      <limit>
        <lower>0</lower>
        <upper>2.36</upper> <!-- 135 degrees -->
        <effort>50</effort>
        <velocity>2</velocity>
      </limit>
    </axis>
  </joint>

  <link name="left_foot">
    <inertial>
      <mass>0.5</mass>
      <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.001" iyz="0" izz="0.001"/>
    </inertial>
    <visual name="visual">
      <geometry>
        <box size="0.2 0.1 0.05"/>
      </geometry>
    </visual>
    <collision name="collision">
      <geometry>
        <box size="0.2 0.1 0.05"/>
      </geometry>
    </collision>
  </link>

  <joint name="left_ankle_joint" type="revolute">
    <parent>left_shin</parent>
    <child>left_foot</child>
    <pose>0 0 -0.4 0 0 0</pose>
    <axis>
      <xyz>1 0 0</xyz> <!-- Ankle pitch -->
      <limit>
        <lower>-0.78</lower>
        <upper>0.78</upper> <!-- 45 degrees each way -->
        <effort>20</effort>
        <velocity>1</velocity>
      </limit>
    </axis>
  </joint>
</model>
```

## Physics Configuration

### Tuning Physics Parameters

Proper physics configuration is essential for realistic humanoid simulation:

```xml
<!-- Physics configuration for humanoid simulation -->
<world name="humanoid_world">
  <physics type="ode">
    <!-- Time step for physics simulation -->
    <max_step_size>0.001</max_step_size>

    <!-- Real-time performance -->
    <real_time_factor>1.0</real_time_factor>
    <real_time_update_rate>1000</real_time_update_rate>

    <!-- Gravity (standard Earth gravity) -->
    <gravity>0 0 -9.8</gravity>

    <!-- ODE solver parameters -->
    <ode>
      <solver>
        <type>quick</type>
        <iters>100</iters>
        <sor>1.3</sor>
      </solver>
      <constraints>
        <cfm>0.0</cfm>
        <erp>0.2</erp>
        <contact_max_correcting_vel>100.0</contact_max_correcting_vel>
        <contact_surface_layer>0.001</contact_surface_layer>
      </constraints>
    </ode>
  </physics>
</world>
```

### Contact and Friction Modeling

Accurate contact modeling is crucial for stable humanoid locomotion:

```xml
<!-- Contact and friction parameters -->
<world name="humanoid_world">
  <physics type="ode">
    <max_step_size>0.001</max_step_size>
    <real_time_factor>1.0</real_time_factor>
  </physics>

  <!-- Ground contact properties -->
  <model name="ground_plane" static="true">
    <link name="link">
      <collision name="collision">
        <geometry>
          <plane>
            <normal>0 0 1</normal>
            <size>100 100</size>
          </plane>
        </geometry>
      </collision>
      <surface>
        <friction>
          <ode>
            <mu>1.0</mu>
            <mu2>1.0</mu2>
            <slip1>0.0</slip1>
            <slip2>0.0</slip2>
          </ode>
          <torsional>
            <coefficient>1.0</coefficient>
            <use_patch_radius>false</use_patch_radius>
            <surface_radius>0.01</surface_radius>
          </torsional>
        </friction>
        <contact>
          <ode>
            <soft_cfm>0.0</soft_cfm>
            <soft_erp>0.2</soft_erp>
            <kp>1e+5</kp>
            <kd>1.0</kd>
            <max_vel>100.0</max_vel>
            <min_depth>0.001</min_depth>
          </ode>
        </contact>
      </surface>
    </link>
  </model>

  <!-- Robot foot contact properties -->
  <model name="humanoid_robot">
    <link name="left_foot">
      <collision name="collision">
        <geometry>
          <box size="0.2 0.1 0.05"/>
        </geometry>
      </collision>
      <surface>
        <friction>
          <ode>
            <mu>0.8</mu>
            <mu2>0.8</mu2>
          </ode>
        </friction>
        <contact>
          <ode>
            <soft_cfm>0.0</soft_cfm>
            <soft_erp>0.1</soft_erp>
          </ode>
        </contact>
      </surface>
    </link>
  </model>
</world>
```

## Sensors in Gazebo

### Camera Sensors

Adding vision sensors to humanoid robots:

```xml
<!-- Camera sensor for humanoid robot -->
<model name="humanoid_robot">
  <link name="head">
    <!-- Head link definition -->
  </link>

  <sensor name="camera" type="camera">
    <pose>0.05 0 0 0 0 0</pose>
    <visualize>true</visualize>
    <camera name="head_camera">
      <horizontal_fov>1.047</horizontal_fov> <!-- 60 degrees -->
      <image>
        <width>640</width>
        <height>480</height>
        <format>R8G8B8</format>
      </image>
      <clip>
        <near>0.1</near>
        <far>10</far>
      </clip>
    </camera>
    <always_on>true</always_on>
    <update_rate>30</update_rate>
    <plugin name="camera_controller" filename="libgazebo_ros_camera.so">
      <frame_name>head_camera_frame</frame_name>
      <topic_name>head_camera/image_raw</topic_name>
      <hack_baseline>0.07</hack_baseline>
    </plugin>
  </sensor>
</model>
```

### IMU Sensors

Inertial measurement units for balance and orientation:

```xml
<!-- IMU sensor for humanoid robot -->
<sensor name="imu_sensor" type="imu">
  <pose>0 0 0 0 0 0</pose>
  <always_on>true</always_on>
  <update_rate>100</update_rate>
  <imu>
    <angular_velocity>
      <x>
        <noise type="gaussian">
          <mean>0.0</mean>
          <stddev>0.01</stddev>
        </noise>
      </x>
      <y>
        <noise type="gaussian">
          <mean>0.0</mean>
          <stddev>0.01</stddev>
        </noise>
      </y>
      <z>
        <noise type="gaussian">
          <mean>0.0</mean>
          <stddev>0.01</stddev>
        </noise>
      </z>
    </angular_velocity>
    <linear_acceleration>
      <x>
        <noise type="gaussian">
          <mean>0.0</mean>
          <stddev>0.017</stddev>
        </noise>
      </x>
      <y>
        <noise type="gaussian">
          <mean>0.0</mean>
          <stddev>0.017</stddev>
        </noise>
      </y>
      <z>
        <noise type="gaussian">
          <mean>0.0</mean>
          <stddev>0.017</stddev>
        </noise>
      </z>
    </linear_acceleration>
  </imu>
  <plugin name="imu_plugin" filename="libgazebo_ros_imu.so">
    <frame_name>imu_link</frame_name>
    <topic_name>imu/data</topic_name>
    <gaussian_noise>0.01</gaussian_noise>
  </plugin>
</sensor>
```

### Force/Torque Sensors

For detecting contact and interaction forces:

```xml
<!-- Force/Torque sensor in robot joints -->
<sensor name="ft_sensor" type="force_torque">
  <always_on>true</always_on>
  <update_rate>100</update_rate>
  <force_torque>
    <frame>child</frame>
    <measure_direction>child_to_parent</measure_direction>
  </force_torque>
  <plugin name="ft_sensor_plugin" filename="libgazebo_ros_ft_sensor.so">
    <frame_name>ft_sensor_frame</frame_name>
    <topic_name>ft_sensor/raw</topic_name>
  </plugin>
</sensor>
```

## ROS 2 Integration

### Launching Gazebo with ROS 2

Creating launch files that integrate Gazebo with ROS 2:

```python
# Example launch file for Gazebo simulation
from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription, ExecuteProcess, RegisterEventHandler
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import PathJoinSubstitution, TextSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare
from launch.event_handlers import OnProcessExit

def generate_launch_description():
    # Package names
    pkg_gazebo_ros = FindPackageShare('gazebo_ros')
    pkg_humanoid_description = FindPackageShare('humanoid_description')

    # Paths
    world_file = PathJoinSubstitution([FindPackageShare('humanoid_gazebo'), 'worlds', 'humanoid_world.world'])

    return LaunchDescription([
        # Launch Gazebo
        IncludeLaunchDescription(
            PythonLaunchDescriptionSource([
                PathJoinSubstitution([pkg_gazebo_ros, 'launch', 'gazebo.launch.py'])
            ]),
            launch_arguments={
                'world': world_file,
                'verbose': 'true'
            }.items()
        ),

        # Spawn robot in Gazebo
        Node(
            package='gazebo_ros',
            executable='spawn_entity.py',
            arguments=[
                '-entity', 'humanoid_robot',
                '-file', PathJoinSubstitution([pkg_humanoid_description, 'urdf', 'humanoid.urdf']),
                '-x', '0', '-y', '0', '-z', '1.0'
            ],
            output='screen'
        )
    ])
```

### Controller Integration

Integrating ROS 2 controllers with Gazebo:

```yaml
# Controller configuration file (controllers.yaml)
controller_manager:
  ros__parameters:
    update_rate: 100  # Hz

    joint_state_broadcaster:
      type: joint_state_broadcaster/JointStateBroadcaster

    left_leg_controller:
      type: position_controllers/JointGroupPositionController

    right_leg_controller:
      type: position_controllers/JointGroupPositionController

left_leg_controller:
  ros__parameters:
    joints:
      - left_hip_joint
      - left_knee_joint
      - left_ankle_joint

right_leg_controller:
  ros__parameters:
    joints:
      - right_hip_joint
      - right_knee_joint
      - right_ankle_joint
```

## Best Practices for Humanoid Simulation

### Performance Optimization

Optimizing Gazebo for complex humanoid robots:

- **Collision Simplification**: Use simpler collision geometries for performance
- **Update Rates**: Balance sensor update rates with computational requirements
- **Physics Parameters**: Tune physics parameters for stability and performance

### Stability Considerations

Ensuring stable simulation for humanoid robots:

- **Mass Distribution**: Properly distribute mass across links
- **Inertial Properties**: Accurate inertial tensors for stable dynamics
- **Joint Limits**: Realistic joint limits and effort constraints

### Validation Strategies

Validating simulation accuracy:

- **Kinematic Validation**: Verify forward and inverse kinematics
- **Dynamic Validation**: Compare simulation vs. theoretical dynamics
- **Sensor Validation**: Ensure sensor data matches expectations

## Learning Outcomes for Instructors

### Module Learning Outcomes
By the end of this section, students will be able to:
- Create and configure Gazebo worlds for humanoid robot simulation
- Define humanoid robot models in SDF format
- Integrate Gazebo with ROS 2 for complete simulation environments
- Configure physics and sensor parameters for realistic simulation

### Assessment Guidelines
- **Knowledge Assessment**: Students explain Gazebo concepts and SDF structure
- **Application Assessment**: Students create a basic humanoid robot model in Gazebo
- **Integration Assessment**: Students integrate their model with ROS 2 controllers

### Curriculum Planning Resources
- **Prerequisites**: Basic understanding of robotics and URDF/SDF
- **Duration**: 4-5 hours for complete understanding
- **Instructor Notes**: Ensure students have access to systems with adequate GPU resources

## Summary

**Topic**: Gazebo Basics for Humanoid Robots
**Key Concepts**: SDF, Physics Simulation, World Design, Sensor Integration
**Model Components**: Links, Joints, Sensors, Physics Parameters
**Integration**: ROS 2 Integration, Launch Files, Controllers
**Best Practices**: Performance Optimization, Stability, Validation
**Learning Objectives**: Create Gazebo Worlds, Define Models, Integrate with ROS 2
**Target Audience**: Students learning Gazebo simulation for robotics
**Assessment Methods**: Knowledge, Application, and Integration assessments
**Duration**: 4-5 hours