---
sidebar_position: 2
title: ROS 2 Architecture
description: Understanding the architecture and concepts of ROS 2 for robotic systems
keywords: [ROS 2 Architecture, DDS, Nodes, Topics, Services, Actions, Parameters]
---

# ROS 2 Architecture

Understanding the architecture of ROS 2 is fundamental to building robust robotic systems. This section covers the core architectural concepts that enable distributed, real-time communication in robotic applications.

## Core Architecture Components

### Data Distribution Service (DDS)
DDS (Data Distribution Service) is the underlying middleware that powers ROS 2 communication:

- **Standard-based**: Based on the OMG DDS specification
- **Language agnostic**: Supports multiple programming languages
- **Quality of Service (QoS)**: Configurable policies for reliability, latency, etc.
- **Discovery**: Automatic discovery of nodes and topics on the network

### Node Architecture
Nodes are the fundamental computing units in ROS 2:

#### Node Characteristics
- **Process-based**: Each node runs as a separate process
- **Communication hub**: Nodes contain publishers, subscribers, services, etc.
- **Lifecycle management**: Nodes can have lifecycle states (unconfigured, inactive, active)
- **Parameter server**: Each node has its own parameter interface

#### Node Implementation Example
```python
import rclpy
from rclpy.node import Node

class RobotControllerNode(Node):
    def __init__(self):
        super().__init__('robot_controller')

        # Create subscribers
        self.joint_state_sub = self.create_subscription(
            JointState,
            '/joint_states',
            self.joint_state_callback,
            10
        )

        # Create publishers
        self.cmd_vel_pub = self.create_publisher(
            Twist,
            '/cmd_vel',
            10
        )

        # Create service server
        self.get_pose_service = self.create_service(
            GetPose,
            'get_robot_pose',
            self.get_pose_callback
        )
```

## Communication Patterns

### Topics - Publish-Subscribe
Topics enable asynchronous, streaming data communication:

#### Publisher Example
```python
def publish_joint_commands(self, joint_positions):
    msg = JointState()
    msg.name = ['joint1', 'joint2', 'joint3']
    msg.position = joint_positions
    self.joint_command_publisher.publish(msg)
```

#### Subscriber Example
```python
def joint_state_callback(self, msg):
    self.current_positions = dict(zip(msg.name, msg.position))
    self.process_joint_states()
```

#### Quality of Service (QoS) Settings
```python
from rclpy.qos import QoSProfile, ReliabilityPolicy, DurabilityPolicy

# For real-time control
qos_profile = QoSProfile(
    depth=1,
    reliability=ReliabilityPolicy.RELIABLE,
    durability=DurabilityPolicy.VOLATILE
)

self.publisher = self.create_publisher(
    JointState,
    '/joint_commands',
    qos_profile
)
```

### Services - Request-Response
Services provide synchronous, request-response communication:

#### Service Definition (example.srv)
```
float64 x
float64 y
float64 theta
---
bool success
string message
```

#### Service Server
```python
def handle_move_to_pose(self, request, response):
    try:
        # Execute movement
        success = self.execute_trajectory(request.x, request.y, request.theta)
        response.success = success
        response.message = "Movement completed" if success else "Movement failed"
    except Exception as e:
        response.success = False
        response.message = str(e)
    return response
```

### Actions - Goal-Based Communication
Actions are perfect for long-running tasks with feedback:

#### Action Definition (MoveToPose.action)
```
# Goal
float64 x
float64 y
float64 theta

---
# Result
bool success
float64 final_x
float64 final_y
float64 final_theta

---
# Feedback
float64 current_x
float64 current_y
float64 current_theta
float64 distance_remaining
```

#### Action Server Implementation
```python
import rclpy
from rclpy.action import ActionServer
from rclpy.node import Node

class MoveToPoseActionServer(Node):
    def __init__(self):
        super().__init__('move_to_pose_action_server')
        self._action_server = ActionServer(
            self,
            MoveToPose,
            'move_to_pose',
            self.execute_callback
        )

    def execute_callback(self, goal_handle):
        feedback_msg = MoveToPose.Feedback()

        # Execute the movement with feedback
        while not self.reached_goal():
            feedback_msg.distance_remaining = self.calculate_distance()
            goal_handle.publish_feedback(feedback_msg)

            if goal_handle.is_cancel_requested:
                goal_handle.canceled()
                return MoveToPose.Result()

        goal_handle.succeed()
        result = MoveToPose.Result()
        return result
```

## Advanced Architecture Concepts

### Composition
Multiple nodes can be composed into a single process for efficiency:

```python
from rclpy import create_node
from rclpy.executors import SingleThreadedExecutor

class CompositeNode(Node):
    def __init__(self):
        super().__init__('composite_node')

        # Create multiple nodes within this process
        self.sensor_processor = SensorProcessorNode()
        self.controller = ControllerNode()
        self.planner = PlannerNode()

        # Use single-threaded executor for composition
        self.executor = SingleThreadedExecutor()
        self.executor.add_node(self.sensor_processor)
        self.executor.add_node(self.controller)
        self.executor.add_node(self.planner)
```

### Lifecycle Nodes
For complex robots, lifecycle nodes provide better state management:

```python
from rclpy.lifecycle import LifecycleNode
from rclpy.lifecycle import TransitionCallbackReturn

class LifecycleRobotController(LifecycleNode):
    def __init__(self):
        super().__init__('lifecycle_robot_controller')

    def on_configure(self, state):
        # Initialize resources
        self.get_logger().info('Configuring robot controller')
        return TransitionCallbackReturn.SUCCESS

    def on_activate(self, state):
        # Activate publishers/subscribers
        self.get_logger().info('Activating robot controller')
        return TransitionCallbackReturn.SUCCESS

    def on_deactivate(self, state):
        # Deactivate but keep resources
        self.get_logger().info('Deactivating robot controller')
        return TransitionCallbackReturn.SUCCESS
```

## Performance Considerations

### Real-Time Requirements
For humanoid robots with real-time constraints:

- **Timing-critical loops**: Use high-priority threads for control loops
- **Memory management**: Pre-allocate message objects when possible
- **Network configuration**: Use appropriate QoS settings for real-time communication

### Resource Management
- **Node lifecycle**: Properly clean up resources when nodes are destroyed
- **Message allocation**: Consider message pools for high-frequency topics
- **Threading**: Use appropriate executor types (MultiThreaded vs SingleThreaded)

## Learning Outcomes for Instructors

### Module Learning Outcomes
By the end of this section, students will be able to:
- Explain the core architecture components of ROS 2
- Implement different communication patterns (topics, services, actions)
- Configure Quality of Service settings for different requirements
- Use advanced concepts like composition and lifecycle nodes

### Assessment Guidelines
- **Knowledge Assessment**: Students explain ROS 2 architecture concepts through diagrams and examples
- **Application Assessment**: Students implement communication patterns for a simple robot
- **Analysis Assessment**: Students evaluate and choose appropriate QoS settings for different scenarios

### Curriculum Planning Resources
- **Prerequisites**: Basic understanding of ROS 2 concepts
- **Duration**: 3-4 hours for complete understanding
- **Instructor Notes**: Emphasize the importance of QoS configuration for real-time systems

## Summary

**Topic**: ROS 2 Architecture
**Key Concepts**: DDS, Nodes, Topics, Services, Actions, QoS, Composition, Lifecycle Nodes
**Communication Patterns**: Publish-subscribe, Request-response, Goal-based
**Architecture Components**: Node architecture, QoS configuration, Lifecycle management
**Learning Objectives**: Understand ROS 2 architecture, Implement communication patterns, Configure QoS
**Target Audience**: Students learning advanced ROS 2 concepts
**Assessment Methods**: Knowledge, Application, and Analysis assessments
**Duration**: 3-4 hours