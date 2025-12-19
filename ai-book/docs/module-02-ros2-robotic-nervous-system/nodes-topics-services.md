---
sidebar_position: 3
title: Nodes, Topics, and Services
description: Understanding the fundamental communication mechanisms in ROS 2
keywords: [ROS 2 Nodes, Topics, Services, Communication, Publishers, Subscribers]
---

# Nodes, Topics, and Services

This section covers the three fundamental communication mechanisms in ROS 2 that form the backbone of robotic communication systems. Understanding these concepts is crucial for building distributed robotic applications.

## Nodes - The Fundamental Computing Units

Nodes are individual processes that perform computation and contain the communication interfaces. In a humanoid robot system, different nodes might handle:

- Joint control and monitoring
- Sensor data processing
- Path planning and navigation
- Perception and computer vision
- High-level behavior management

### Node Creation and Management

#### Basic Node Structure
```python
import rclpy
from rclpy.node import Node

class HumanoidController(Node):
    def __init__(self):
        super().__init__('humanoid_controller')

        # Initialize node-specific parameters
        self.declare_parameter('control_rate', 100)
        self.control_rate = self.get_parameter('control_rate').value

        # Create timers, publishers, subscribers, etc.
        self.control_timer = self.create_timer(
            1.0/self.control_rate,
            self.control_loop
        )

        self.get_logger().info(f'Humanoid Controller initialized at {self.control_rate}Hz')

    def control_loop(self):
        # Implement control logic here
        pass
```

#### Node Lifecycle and Destruction
```python
def destroy_node(self):
    # Clean up resources before node destruction
    if hasattr(self, 'control_timer'):
        self.control_timer.destroy()
    super().destroy_node()
```

### Best Practices for Node Development

#### 1. Parameter Management
```python
def __init__(self):
    super().__init__('sensor_processor')

    # Declare parameters with defaults
    self.declare_parameter('camera_topic', '/camera/image_raw')
    self.declare_parameter('processing_rate', 30.0)
    self.declare_parameter('image_width', 640)
    self.declare_parameter('image_height', 480)

    # Access parameters
    self.camera_topic = self.get_parameter('camera_topic').value
    self.processing_rate = self.get_parameter('processing_rate').value
```

#### 2. Error Handling and Recovery
```python
def sensor_callback(self, msg):
    try:
        processed_data = self.process_sensor_data(msg)
        self.publish_processed_data(processed_data)
    except Exception as e:
        self.get_logger().error(f'Error processing sensor data: {e}')
        # Implement recovery strategy
        self.recover_from_error()
```

## Topics - Publish-Subscribe Communication

Topics enable asynchronous, streaming data communication between nodes. They're perfect for sensor data, joint states, and other continuous data streams.

### Publishers
Publishers send messages to topics. Each node can have multiple publishers.

#### Publisher Creation and Usage
```python
from sensor_msgs.msg import JointState
from std_msgs.msg import Float64MultiArray

class JointController(Node):
    def __init__(self):
        super().__init__('joint_controller')

        # Create publisher for joint commands
        self.joint_command_publisher = self.create_publisher(
            JointState,
            '/joint_group_position_controller/commands',
            10  # Queue size
        )

        # Timer to send commands at regular intervals
        self.command_timer = self.create_timer(0.01, self.send_joint_commands)  # 100Hz

        self.target_positions = [0.0, 0.0, 0.0]  # [hip, knee, ankle]

    def send_joint_commands(self):
        msg = JointState()
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.name = ['left_hip', 'left_knee', 'left_ankle']
        msg.position = self.target_positions

        self.joint_command_publisher.publish(msg)
```

### Subscribers
Subscribers receive messages from topics. Multiple nodes can subscribe to the same topic.

#### Subscriber Creation and Usage
```python
class StateEstimator(Node):
    def __init__(self):
        super().__init__('state_estimator')

        # Subscribe to joint states
        self.joint_state_subscriber = self.create_subscription(
            JointState,
            '/joint_states',
            self.joint_state_callback,
            10  # Queue size
        )

        # Subscribe to IMU data
        self.imu_subscriber = self.create_subscription(
            Imu,
            '/imu/data',
            self.imu_callback,
            10
        )

        self.current_joint_positions = {}
        self.current_orientation = None

    def joint_state_callback(self, msg):
        # Update internal state with new joint positions
        for name, position in zip(msg.name, msg.position):
            self.current_joint_positions[name] = position

        # Process the updated state
        self.update_robot_state()

    def imu_callback(self, msg):
        self.current_orientation = msg.orientation
        self.process_imu_data()
```

### Topic Best Practices

#### 1. Message Rate Optimization
```python
# For high-frequency topics, consider message throttling
from rclpy.qos import QoSProfile, DurabilityPolicy

# High-frequency sensor data
high_freq_qos = QoSProfile(
    depth=1,
    durability=DurabilityPolicy.VOLATILE
)

# Low-frequency command data
low_freq_qos = QoSProfile(
    depth=10,
    durability=DurabilityPolicy.TRANSIENT_LOCAL
)
```

#### 2. Message Filtering
```python
class MessageFilter(Node):
    def __init__(self):
        super().__init__('message_filter')

        self.subscriber = self.create_subscription(
            JointState,
            '/joint_states',
            self.filtered_callback,
            10
        )

        self.last_message_time = self.get_clock().now()
        self.message_interval = 0.1  # 10Hz maximum

    def filtered_callback(self, msg):
        current_time = self.get_clock().now()
        time_diff = (current_time - self.last_message_time).nanoseconds / 1e9

        if time_diff >= self.message_interval:
            self.process_message(msg)
            self.last_message_time = current_time
```

## Services - Request-Response Communication

Services provide synchronous, request-response communication. They're ideal for tasks that have a clear beginning and end, such as:

- Robot state queries
- Calibration procedures
- Configuration changes
- Diagnostic requests

### Service Servers
Service servers respond to requests from clients.

#### Service Server Implementation
```python
from example_interfaces.srv import SetBool
from humanoid_msgs.srv import GetRobotPose

class RobotServiceServer(Node):
    def __init__(self):
        super().__init__('robot_service_server')

        # Create service for getting robot pose
        self.get_pose_service = self.create_service(
            GetRobotPose,
            'get_robot_pose',
            self.get_robot_pose_callback
        )

        # Create service for emergency stop
        self.emergency_stop_service = self.create_service(
            SetBool,
            'emergency_stop',
            self.emergency_stop_callback
        )

    def get_robot_pose_callback(self, request, response):
        # Get current robot pose from state estimator
        try:
            pose = self.get_current_pose()
            response.success = True
            response.pose = pose
            response.message = "Pose retrieved successfully"
        except Exception as e:
            response.success = False
            response.message = f"Failed to get pose: {str(e)}"

        return response

    def emergency_stop_callback(self, request, response):
        if request.data:  # Emergency stop requested
            self.execute_emergency_stop()
            response.success = True
            response.message = "Emergency stop executed"
        else:  # Resume operation
            self.resume_operation()
            response.success = True
            response.message = "Operation resumed"

        return response
```

### Service Clients
Service clients make requests to service servers.

#### Service Client Implementation
```python
class RobotController(Node):
    def __init__(self):
        super().__init__('robot_controller')

        # Create client for getting robot pose
        self.get_pose_client = self.create_client(
            GetRobotPose,
            'get_robot_pose'
        )

        # Wait for service to be available
        while not self.get_pose_client.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Service not available, waiting again...')

    def request_robot_pose(self):
        request = GetRobotPose.Request()

        # Call service asynchronously
        future = self.get_pose_client.call_async(request)
        future.add_done_callback(self.pose_response_callback)

    def pose_response_callback(self, future):
        try:
            response = future.result()
            if response.success:
                self.current_pose = response.pose
                self.get_logger().info(f'Received pose: {response.pose}')
            else:
                self.get_logger().error(f'Service call failed: {response.message}')
        except Exception as e:
            self.get_logger().error(f'Service call failed with exception: {e}')
```

## Advanced Communication Patterns

### Publisher-Subscriber with Transformation
```python
import tf2_ros
from geometry_msgs.msg import TransformStamped

class TransformPublisher(Node):
    def __init__(self):
        super().__init__('transform_publisher')

        self.tf_broadcaster = tf2_ros.TransformBroadcaster(self)
        self.timer = self.create_timer(0.01, self.broadcast_transform)

    def broadcast_transform(self):
        t = TransformStamped()

        t.header.stamp = self.get_clock().now().to_msg()
        t.header.frame_id = 'odom'
        t.child_frame_id = 'base_link'

        # Set transform (example values)
        t.transform.translation.x = 1.0
        t.transform.translation.y = 0.0
        t.transform.translation.z = 0.0

        # Set rotation (identity quaternion)
        t.transform.rotation.x = 0.0
        t.transform.rotation.y = 0.0
        t.transform.rotation.z = 0.0
        t.transform.rotation.w = 1.0

        self.tf_broadcaster.sendTransform(t)
```

### Multiple Publishers/Single Subscriber Pattern
```python
class SensorFusionNode(Node):
    def __init__(self):
        super().__init__('sensor_fusion')

        # Multiple sensor inputs
        self.imu_sub = self.create_subscription(
            Imu, '/imu/data', self.imu_callback, 10
        )
        self.odom_sub = self.create_subscription(
            Odometry, '/odom', self.odom_callback, 10
        )
        self.lidar_sub = self.create_subscription(
            LaserScan, '/scan', self.lidar_callback, 10
        )

        # Single output
        self.fused_state_pub = self.create_publisher(
            RobotState, '/fused_state', 10
        )

        self.fusion_algorithm = RobotStateFusion()

    def process_all_sensors(self):
        # Implement sensor fusion logic
        fused_state = self.fusion_algorithm.update(
            self.imu_data, self.odom_data, self.lidar_data
        )
        self.fused_state_pub.publish(fused_state)
```

## Learning Outcomes for Instructors

### Module Learning Outcomes
By the end of this section, students will be able to:
- Create and manage ROS 2 nodes with proper parameter handling
- Implement publishers and subscribers for continuous data streams
- Design and use services for request-response communication
- Apply advanced communication patterns for robotic systems

### Assessment Guidelines
- **Knowledge Assessment**: Students explain node architecture and communication patterns
- **Application Assessment**: Students implement a working node with publishers/subscribers
- **Integration Assessment**: Students create a service server and client that communicate properly

### Curriculum Planning Resources
- **Prerequisites**: Basic understanding of ROS 2 concepts and Python
- **Duration**: 4-5 hours for complete understanding
- **Instructor Notes**: Provide hands-on practice with actual ROS 2 installation for best learning

## Summary

**Topic**: Nodes, Topics, and Services in ROS 2
**Key Concepts**: Node architecture, Publish-subscribe communication, Service communication
**Communication Types**: Topics (asynchronous), Services (synchronous), Publishers, Subscribers
**Best Practices**: Parameter management, Error handling, Message rate optimization
**Learning Objectives**: Create nodes, Implement communication patterns, Use services effectively
**Target Audience**: Students learning ROS 2 communication mechanisms
**Assessment Methods**: Knowledge, Application, and Integration assessments
**Duration**: 4-5 hours