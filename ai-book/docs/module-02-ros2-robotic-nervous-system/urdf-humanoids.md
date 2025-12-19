---
sidebar_position: 4
title: URDF for Humanoid Robots
description: Understanding URDF (Unified Robot Description Format) for describing humanoid robot structures in ROS 2
keywords: [URDF, Humanoid Robots, Robot Description, Kinematics, ROS 2, XML]
---

# URDF for Humanoid Robots

URDF (Unified Robot Description Format) is the standard way to describe robot models in ROS 2. For humanoid robots, URDF provides a comprehensive description of the robot's physical structure, including links, joints, and their relationships. This forms the foundation for simulation, visualization, and kinematic analysis.

## Understanding URDF Structure

### Basic URDF Components

URDF is an XML-based format that describes a robot as a collection of links connected by joints:

```xml
<robot name="humanoid_robot">
  <!-- Links represent rigid bodies -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.5 0.5 0.2"/>
      </geometry>
      <material name="gray">
        <color rgba="0.5 0.5 0.5 1.0"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.5 0.5 0.2"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/>
    </inertial>
  </link>
</robot>
```

### Links and Joints Hierarchy

For humanoid robots, the structure typically follows a tree-like hierarchy:

```xml
<robot name="humanoid_robot">
  <!-- Root link -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.1 0.1 0.1"/>
      </geometry>
    </visual>
  </link>

  <!-- Torso -->
  <joint name="torso_joint" type="fixed">
    <parent link="base_link"/>
    <child link="torso"/>
    <origin xyz="0 0 0.1" rpy="0 0 0"/>
  </joint>

  <link name="torso">
    <visual>
      <geometry>
        <box size="0.2 0.3 0.4"/>
      </geometry>
    </visual>
  </link>

  <!-- Head -->
  <joint name="head_joint" type="revolute">
    <parent link="torso"/>
    <child link="head"/>
    <origin xyz="0 0 0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
  </joint>

  <link name="head">
    <visual>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
    </visual>
  </link>

  <!-- Left Arm -->
  <joint name="left_shoulder_joint" type="revolute">
    <parent link="torso"/>
    <child link="left_upper_arm"/>
    <origin xyz="0.15 0 0.1" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
  </joint>

  <link name="left_upper_arm">
    <visual>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
    </visual>
  </link>
</robot>
```

## Humanoid-Specific Considerations

### Joint Types for Humanoid Robots

Different joint types are used for different parts of the humanoid body:

```xml
<!-- Fixed joints for rigid connections -->
<joint name="fixed_connection" type="fixed">
  <parent link="parent_link"/>
  <child link="child_link"/>
  <origin xyz="0 0 0.1" rpy="0 0 0"/>
</joint>

<!-- Revolute joints for rotational movement -->
<joint name="elbow_joint" type="revolute">
  <parent link="upper_arm"/>
  <child link="forearm"/>
  <origin xyz="0 0 -0.15" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <limit lower="-2.0" upper="2.0" effort="20" velocity="2"/>
</joint>

<!-- Continuous joints for unlimited rotation -->
<joint name="continuous_joint" type="continuous">
  <parent link="base"/>
  <child link="rotating_part"/>
  <axis xyz="0 0 1"/>
</joint>

<!-- Prismatic joints for linear movement -->
<joint name="prismatic_joint" type="prismatic">
  <parent link="base"/>
  <child link="slider"/>
  <axis xyz="0 1 0"/>
  <limit lower="0" upper="0.1" effort="100" velocity="0.5"/>
</joint>
```

### Material and Visual Properties

Proper visual properties enhance simulation and visualization:

```xml
<robot name="humanoid_robot">
  <!-- Define materials -->
  <material name="red">
    <color rgba="0.8 0.1 0.1 1.0"/>
  </material>

  <material name="blue">
    <color rgba="0.1 0.1 0.8 1.0"/>
  </material>

  <material name="white">
    <color rgba="0.9 0.9 0.9 1.0"/>
  </material>

  <!-- Link with visual properties -->
  <link name="head">
    <visual>
      <geometry>
        <mesh filename="package://humanoid_description/meshes/head.dae"/>
      </geometry>
      <material name="white"/>
    </visual>

    <collision>
      <geometry>
        <sphere radius="0.08"/>
      </geometry>
    </collision>

    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.001" iyz="0" izz="0.001"/>
    </inertial>
  </link>
</robot>
```

## Advanced URDF Features for Humanoids

### Transmission Elements

For actuator integration, transmission elements define how joints connect to actuators:

```xml
<robot name="humanoid_robot">
  <!-- Joint definitions -->
  <link name="link1"/>
  <link name="link2"/>

  <joint name="joint1" type="revolute">
    <parent link="link1"/>
    <child link="link2"/>
    <axis xyz="0 0 1"/>
    <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
  </joint>

  <!-- Transmission for ROS 2 control -->
  <transmission name="joint1_transmission" type="transmission_interface/SimpleTransmission">
    <joint name="joint1">
      <hardwareInterface>hardware_interface/EffortJointInterface</hardwareInterface>
    </joint>
    <actuator name="joint1_motor">
      <mechanicalReduction>1</mechanicalReduction>
    </actuator>
  </transmission>
</robot>
```

### Gazebo-Specific Extensions

For simulation in Gazebo, additional Gazebo-specific elements can be included:

```xml
<robot name="humanoid_robot">
  <!-- Standard URDF content -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.2 0.2 0.2"/>
      </geometry>
    </visual>
    <collision>
      <geometry>
        <box size="0.2 0.2 0.2"/>
      </geometry>
    </collision>
  </link>

  <!-- Gazebo-specific extensions -->
  <gazebo reference="base_link">
    <material>Gazebo/Blue</material>
    <mu1>0.2</mu1>
    <mu2>0.2</mu2>
    <kp>1000000.0</kp>
    <kd>100.0</kd>
  </gazebo>

  <!-- Gazebo plugin for ROS 2 control -->
  <gazebo>
    <plugin name="gazebo_ros_control" filename="libgazebo_ros2_control.so">
      <parameters>$(find humanoid_description)/config/hardware.yaml</parameters>
    </plugin>
  </gazebo>
</robot>
```

## URDF Best Practices for Humanoids

### Coordinate System Standards

Following consistent coordinate system conventions is crucial:

```xml
<!-- Standard humanoid coordinate system -->
<!-- X: Forward -->
<!-- Y: Left -->
<!-- Z: Up -->

<robot name="humanoid_robot">
  <link name="base_link">
    <visual>
      <origin xyz="0 0 0" rpy="0 0 0"/>
      <geometry>
        <box size="0.1 0.1 0.1"/>
      </geometry>
    </visual>
  </link>

  <!-- Joint origins should be defined relative to parent link -->
  <joint name="torso_joint" type="fixed">
    <parent link="base_link"/>
    <child link="torso"/>
    <origin xyz="0 0 0.05" rpy="0 0 0"/> <!-- Move up 5cm from base -->
  </joint>
</robot>
```

### Inertial Properties

Accurate inertial properties are essential for realistic simulation:

```xml
<!-- Example of calculating inertial properties -->
<!-- For a box: Ixx = 1/12 * m * (h² + d²) -->
<!-- Where m = mass, h = height, d = depth -->

<link name="upper_arm">
  <visual>
    <geometry>
      <cylinder length="0.3" radius="0.05"/>
    </geometry>
  </visual>

  <collision>
    <geometry>
      <cylinder length="0.3" radius="0.05"/>
    </geometry>
  </collision>

  <inertial>
    <mass value="0.8"/>
    <!-- For cylinder aligned along Z axis -->
    <inertia ixx="0.006" ixy="0" ixz="0" iyy="0.006" iyz="0" izz="0.001"/>
  </inertial>
</link>
```

## ROS 2 Integration with URDF

### Launch Files for URDF

URDF files are typically loaded using launch files:

```python
from launch import LaunchDescription
from launch.substitutions import Command
from launch_ros.actions import Node
from ament_index_python.packages import get_package_share_directory
import os

def generate_launch_description():
    pkg_share = get_package_share_directory('humanoid_description')
    urdf_file = os.path.join(pkg_share, 'urdf', 'humanoid.urdf')

    with open(urdf_file, 'r') as infp:
        robot_desc = infp.read()

    return LaunchDescription([
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            parameters=[{'robot_description': robot_desc}]
        ),

        Node(
            package='joint_state_publisher_gui',
            executable='joint_state_publisher_gui',
            name='joint_state_publisher_gui'
        )
    ])
```

### Robot State Publisher

The robot state publisher node uses URDF to publish transforms:

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState
from tf2_ros import TransformBroadcaster
from geometry_msgs.msg import TransformStamped

class RobotStatePublisher(Node):
    def __init__(self):
        super().__init__('robot_state_publisher')

        self.joint_state_sub = self.create_subscription(
            JointState,
            'joint_states',
            self.joint_state_callback,
            10
        )

        self.tf_broadcaster = TransformBroadcaster(self)

    def joint_state_callback(self, msg):
        # Process joint states and broadcast transforms
        for i, joint_name in enumerate(msg.name):
            transform = TransformStamped()
            transform.header.stamp = self.get_clock().now().to_msg()
            transform.header.frame_id = 'base_link'
            transform.child_frame_id = joint_name + '_link'
            transform.transform.translation.x = 0.0
            transform.transform.translation.y = 0.0
            transform.transform.translation.z = 0.0
            transform.transform.rotation.w = 1.0

            self.tf_broadcaster.sendTransform(transform)
```

## Common URDF Patterns for Humanoid Robots

### Bipedal Locomotion Structure

```xml
<robot name="bipedal_humanoid">
  <!-- Root body -->
  <link name="base_link"/>

  <!-- Torso -->
  <joint name="torso_joint" type="fixed">
    <parent link="base_link"/>
    <child link="torso"/>
  </joint>
  <link name="torso"/>

  <!-- Left Leg -->
  <joint name="left_hip_joint" type="revolute">
    <parent link="torso"/>
    <child link="left_thigh"/>
    <axis xyz="0 0 1"/>
    <limit lower="-1.57" upper="1.57" effort="50" velocity="2"/>
  </joint>

  <link name="left_thigh"/>

  <joint name="left_knee_joint" type="revolute">
    <parent link="left_thigh"/>
    <child link="left_shin"/>
    <axis xyz="0 0 1"/>
    <limit lower="0" upper="2.36" effort="50" velocity="2"/>
  </joint>

  <link name="left_shin"/>

  <joint name="left_ankle_joint" type="revolute">
    <parent link="left_shin"/>
    <child link="left_foot"/>
    <axis xyz="0 0 1"/>
    <limit lower="-0.78" upper="0.78" effort="30" velocity="1"/>
  </joint>

  <link name="left_foot"/>
</robot>
```

### Manipulation Arms

```xml
<!-- Right arm for manipulation -->
<joint name="right_shoulder_pitch" type="revolute">
  <parent link="torso"/>
  <child link="right_upper_arm"/>
  <origin xyz="0.1 0 0.2" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <limit lower="-1.57" upper="1.57" effort="30" velocity="2"/>
</joint>

<link name="right_upper_arm">
  <visual>
    <geometry>
      <cylinder length="0.3" radius="0.05"/>
    </geometry>
  </visual>
</link>

<joint name="right_elbow_joint" type="revolute">
  <parent link="right_upper_arm"/>
  <child link="right_forearm"/>
  <origin xyz="0 0 -0.3" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <limit lower="-2.36" upper="0" effort="20" velocity="2"/>
</joint>

<link name="right_forearm">
  <visual>
    <geometry>
      <cylinder length="0.25" radius="0.04"/>
    </geometry>
  </visual>
</link>

<joint name="right_wrist_joint" type="revolute">
  <parent link="right_forearm"/>
  <child link="right_hand"/>
  <origin xyz="0 0 -0.25" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
</joint>

<link name="right_hand">
  <visual>
    <geometry>
      <box size="0.1 0.08 0.05"/>
    </geometry>
  </visual>
</link>
```

## Learning Outcomes for Instructors

### Module Learning Outcomes
By the end of this section, students will be able to:
- Create URDF files describing humanoid robot structures
- Define proper links, joints, and coordinate systems for humanoid robots
- Implement visual, collision, and inertial properties in URDF
- Integrate URDF with ROS 2 for visualization and simulation

### Assessment Guidelines
- **Knowledge Assessment**: Students explain URDF structure and components for humanoid robots
- **Application Assessment**: Students create a complete URDF for a simple humanoid model
- **Integration Assessment**: Students load their URDF in ROS 2 and visualize it properly

### Curriculum Planning Resources
- **Prerequisites**: Basic understanding of ROS 2 and XML
- **Duration**: 3-4 hours for complete understanding
- **Instructor Notes**: Provide hands-on practice with actual URDF files and visualization tools

## Summary

**Topic**: URDF for Humanoid Robots
**Key Concepts**: URDF Structure, Links and Joints, Coordinate Systems, Inertial Properties
**Humanoid-Specific Elements**: Joint Types, Visual Properties, Transmission Elements
**Integration**: ROS 2 Integration, Launch Files, Robot State Publisher
**Learning Objectives**: Create URDF, Define Robot Structure, Implement Properties, Integrate with ROS 2
**Target Audience**: Students learning robot description and simulation
**Assessment Methods**: Knowledge, Application, and Integration assessments
**Duration**: 3-4 hours