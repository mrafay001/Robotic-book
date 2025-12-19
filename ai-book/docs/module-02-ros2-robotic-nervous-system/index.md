---
sidebar_position: 1
title: Module 2 - ROS 2 - Robotic Nervous System
description: Understanding ROS 2 as the middleware for robotic control systems
keywords: [ROS 2, Robotic Middleware, Nodes, Topics, Services, Actions, URDF]
---

# Module 2: ROS 2 - Robotic Nervous System

This module introduces ROS 2 (Robot Operating System 2), the middleware framework that serves as the nervous system for robotic systems. You'll learn how ROS 2 enables communication between different components of a robot, allowing for distributed control and coordination.

## Learning Outcomes

By the end of this module, you will:
- Understand the architecture and concepts of ROS 2
- Create and manage ROS 2 nodes for different robot components
- Implement communication patterns using topics, services, and actions
- Design robot descriptions using URDF for humanoid robots

## Module Overview

ROS 2 provides the communication infrastructure that allows different parts of a robot to work together. Think of it as the nervous system of the robot, enabling:

- **Inter-process communication**: Different software components can communicate regardless of programming language
- **Distributed computing**: Components can run on different computers or processors
- **Hardware abstraction**: Same code can work with different hardware configurations
- **Tool ecosystem**: Rich set of tools for debugging, visualization, and development

### Key Concepts

1. **Nodes**: Individual processes that perform computation
2. **Topics**: Publish-subscribe communication pattern for streaming data
3. **Services**: Request-response communication pattern for remote procedure calls
4. **Actions**: Goal-based communication for long-running tasks with feedback
5. **Parameters**: Configuration values that can be set at runtime
6. **Launch files**: Mechanisms to start multiple nodes together

## ROS 2 Architecture

ROS 2 uses a distributed architecture based on the Data Distribution Service (DDS) standard:

### Nodes
Nodes are the fundamental computing units in ROS 2. Each node typically performs a specific task:
- **Sensor nodes**: Process data from sensors (cameras, LiDAR, IMU)
- **Controller nodes**: Implement control algorithms for actuators
- **Perception nodes**: Process sensor data to understand the environment
- **Planning nodes**: Generate trajectories and motion plans

### Topics and Messages
Topics enable asynchronous communication through a publish-subscribe model:
- **Publishers** send messages to topics
- **Subscribers** receive messages from topics
- **Messages** have standardized formats defined in `.msg` files

Common message types for humanoid robots:
- `sensor_msgs/JointState`: Joint positions, velocities, and efforts
- `sensor_msgs/Image`: Camera images
- `sensor_msgs/PointCloud2`: 3D point cloud data
- `geometry_msgs/Twist`: Velocity commands
- `nav_msgs/Odometry`: Robot pose and velocity

### Services and Actions
- **Services**: Synchronous request-response communication (e.g., "get robot status")
- **Actions**: Asynchronous goal-based communication with feedback (e.g., "move to position")

## URDF - Unified Robot Description Format

URDF is crucial for humanoid robots as it describes the robot's physical properties:

```xml
<robot name="humanoid_robot">
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.5 0.5 0.2"/>
      </geometry>
    </visual>
  </link>

  <joint name="torso_joint" type="revolute">
    <parent link="base_link"/>
    <child link="torso"/>
    <axis xyz="0 0 1"/>
    <limit lower="-1.57" upper="1.57" effort="100" velocity="1"/>
  </joint>
</robot>
```

## Practical Implementation

### Setting up a ROS 2 Workspace
```bash
mkdir -p ~/ros2_ws/src
cd ~/ros2_ws
colcon build
source install/setup.bash
```

### Creating a Simple Publisher Node
```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class MinimalPublisher(Node):
    def __init__(self):
        super().__init__('minimal_publisher')
        self.publisher_ = self.create_publisher(String, 'topic', 10)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        msg = String()
        msg.data = 'Hello World: %d' % self.i
        self.publisher_.publish(msg)
        self.get_logger().info('Publishing: "%s"' % msg.data)
        self.i += 1
```

## Learning Outcomes for Instructors

### Module Learning Outcomes
By the end of this module, students will be able to:
- Understand the architecture and concepts of ROS 2
- Create and manage ROS 2 nodes for different robot components
- Implement communication patterns using topics, services, and actions
- Design robot descriptions using URDF for humanoid robots

### Assessment Guidelines
- **Knowledge Assessment**: Students demonstrate understanding of ROS 2 concepts through written analysis
- **Application Assessment**: Students create simple ROS 2 nodes and communication patterns
- **Integration Assessment**: Students implement a complete communication system between multiple nodes

### Curriculum Planning Resources
- **Weekly Breakdown**: This module aligns with Weeks 3-5 of the 13-week curriculum
- **Prerequisites**: Basic Python knowledge and understanding of Physical AI concepts
- **Lab Time**: Suggested 6-8 hours for complete module understanding
- **Instructor Notes**: Ensure students have access to ROS 2 Humble Hawksbill installation

## Summary

**Topic**: Module 2 - ROS 2 - Robotic Nervous System
**Key Concepts**: Nodes, Topics, Services, Actions, Parameters, Launch files, URDF
**Architecture**: Distributed computing with DDS, Publish-subscribe model
**Learning Objectives**: Understand ROS 2 architecture, Create nodes, Implement communication, Design URDF
**Module Focus**: Middleware for robotic control and coordination
**Target Audience**: Students learning ROS 2 for robotic systems
**Assessment Methods**: Knowledge, Application, and Integration assessments
**Prerequisites**: Basic Python knowledge, Physical AI concepts
**Curriculum Alignment**: Weeks 3-5 of 13-week curriculum
**Duration**: 6-8 hours