---
sidebar_position: 3
title: Manipulation and Grasping
description: Understanding robotic manipulation and grasping techniques for humanoid robots
keywords: [Robotic Manipulation, Grasping, End-Effector Control, Manipulation Planning, Humanoid Manipulation]
---

# Manipulation and Grasping

Robotic manipulation and grasping form the cornerstone of humanoid robot interaction with the physical world. This module explores the complex interplay between perception, planning, control, and mechanical design that enables humanoid robots to manipulate objects effectively in unstructured environments.

## Fundamentals of Robotic Manipulation

### Manipulation Control Architecture

The manipulation system architecture encompasses perception, planning, and control components working in harmony:

```python
# Manipulation control architecture
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState, Image
from geometry_msgs.msg import Pose, WrenchStamped
from std_msgs.msg import String
from trajectory_msgs.msg import JointTrajectory, JointTrajectoryPoint
from control_msgs.msg import JointTrajectoryController
import numpy as np
import math

class ManipulationController(Node):
    def __init__(self):
        super().__init__('manipulation_controller')

        # Publishers
        self.left_arm_pub = self.create_publisher(JointTrajectory, '/left_arm_controller/joint_trajectory', 10)
        self.right_arm_pub = self.create_publisher(JointTrajectory, '/right_arm_controller/joint_trajectory', 10)
        self.gripper_pub = self.create_publisher(JointTrajectory, '/gripper_controller/joint_trajectory', 10)
        self.status_pub = self.create_publisher(String, '/manipulation/status', 10)

        # Subscribers
        self.joint_state_sub = self.create_subscription(JointState, '/joint_states', self.joint_state_callback, 10)
        self.object_pose_sub = self.create_subscription(Pose, '/object_detection/pose', self.object_pose_callback, 10)

        # Manipulation components
        self.kinematics = HumanoidArmKinematics()
        self.grasp_planner = GraspPlanner()
        self.trajectory_generator = HumanoidTrajectoryGenerator()
        self.force_controller = ForceController()

        # Robot state
        self.current_joint_states = {}
        self.object_poses = {}
        self.manipulation_state = 'idle'

        # Manipulation parameters
        self.approach_distance = 0.1  # meters
        self.grasp_force = 20.0       # Newtons
        self.release_force = 5.0      # Newtons

        self.get_logger().info('Manipulation controller initialized')

    def joint_state_callback(self, msg: JointState):
        """Update current joint states"""
        for i, name in enumerate(msg.name):
            if i < len(msg.position):
                self.current_joint_states[name] = {
                    'position': msg.position[i],
                    'velocity': msg.velocity[i] if i < len(msg.velocity) else 0.0,
                    'effort': msg.effort[i] if i < len(msg.effort) else 0.0
                }

    def object_pose_callback(self, msg: Pose):
        """Update detected object pose"""
        self.object_poses['target_object'] = {
            'position': [msg.position.x, msg.position.y, msg.position.z],
            'orientation': [msg.orientation.x, msg.orientation.y, msg.orientation.z, msg.orientation.w]
        }

    def execute_manipulation_task(self, task_description):
        """Execute a manipulation task based on description"""
        self.get_logger().info(f'Executing manipulation task: {task_description}')

        try:
            # Parse task description
            task = self.parse_task_description(task_description)

            # Plan manipulation sequence
            manipulation_plan = self.plan_manipulation(task)

            # Execute plan
            success = self.execute_manipulation_plan(manipulation_plan)

            if success:
                self.publish_status("Manipulation task completed successfully")
                return True
            else:
                self.publish_status("Manipulation task failed")
                return False

        except Exception as e:
            self.get_logger().error(f'Manipulation task error: {e}')
            self.publish_status(f"Manipulation error: {e}")
            return False

    def parse_task_description(self, task_description):
        """Parse natural language task description into structured format"""
        # This would use NLP to parse the task
        # For now, implement simple keyword-based parsing
        task = {
            'action': 'grasp',
            'object': 'unknown',
            'target_location': None,
            'gripper_type': 'parallel'
        }

        if 'grasp' in task_description.lower() or 'pick' in task_description.lower():
            task['action'] = 'grasp'
        elif 'place' in task_description.lower() or 'put' in task_description.lower():
            task['action'] = 'place'
        elif 'move' in task_description.lower():
            task['action'] = 'move'

        # Extract object
        if 'cup' in task_description.lower():
            task['object'] = 'cup'
        elif 'box' in task_description.lower():
            task['object'] = 'box'
        elif 'bottle' in task_description.lower():
            task['object'] = 'bottle'

        return task

    def plan_manipulation(self, task):
        """Plan manipulation sequence based on task"""
        plan = []

        if task['action'] == 'grasp':
            # Plan approach -> grasp -> lift sequence
            plan.extend([
                self.plan_approach_to_object(task['object']),
                self.plan_grasp_object(task['object']),
                self.plan_lift_object(task['object'])
            ])
        elif task['action'] == 'place':
            # Plan approach -> place -> retract sequence
            plan.extend([
                self.plan_approach_to_target(task.get('target_location')),
                self.plan_place_object(task['object']),
                self.plan_retract_gripper()
            ])
        elif task['action'] == 'move':
            # Plan pick-and-place sequence
            plan.extend([
                self.plan_approach_to_object(task['object']),
                self.plan_grasp_object(task['object']),
                self.plan_lift_object(task['object']),
                self.plan_move_to_target(task.get('target_location')),
                self.plan_place_object(task['object']),
                self.plan_retract_gripper()
            ])

        return plan

    def plan_approach_to_object(self, object_name):
        """Plan approach trajectory to object"""
        if object_name not in self.object_poses:
            raise ValueError(f"Object {object_name} not detected")

        object_pose = self.object_poses[object_name]

        # Calculate approach pose (slightly above and away from object)
        approach_pose = {
            'position': [
                object_pose['position'][0],
                object_pose['position'][1],
                object_pose['position'][2] + self.approach_distance
            ],
            'orientation': object_pose['orientation']
        }

        # Generate trajectory to approach pose
        current_joints = self.get_current_arm_joints('left')
        target_joints = self.kinematics.inverse_kinematics(approach_pose, 'left_arm')

        trajectory = self.trajectory_generator.generate_joint_trajectory(
            current_joints['joint_angles'],
            target_joints['joint_angles'],
            duration=2.0
        )

        return {
            'type': 'approach',
            'trajectory': trajectory,
            'gripper_state': 'open',
            'description': f'Approach to {object_name}'
        }

    def plan_grasp_object(self, object_name):
        """Plan grasp trajectory"""
        if object_name not in self.object_poses:
            raise ValueError(f"Object {object_name} not detected")

        object_pose = self.object_poses[object_name]

        # Determine grasp type based on object
        grasp_type = self.grasp_planner.determine_grasp_type(object_name)
        grasp_pose = self.grasp_planner.calculate_grasp_pose(object_pose, grasp_type)

        # Generate trajectory to grasp pose
        current_joints = self.get_current_arm_joints('left')
        target_joints = self.kinematics.inverse_kinematics(grasp_pose, 'left_arm')

        trajectory = self.trajectory_generator.generate_joint_trajectory(
            current_joints['joint_angles'],
            target_joints['joint_angles'],
            duration=1.5
        )

        return {
            'type': 'grasp',
            'trajectory': trajectory,
            'gripper_state': 'close',
            'grasp_force': self.grasp_force,
            'description': f'Grasp {object_name}'
        }

    def plan_lift_object(self, object_name):
        """Plan lift trajectory after grasping"""
        # Current pose after grasping
        current_joints = self.get_current_arm_joints('left')

        # Calculate lift pose (lift object higher)
        lift_pose = self.calculate_lift_pose(object_name)

        target_joints = self.kinematics.inverse_kinematics(lift_pose, 'left_arm')

        trajectory = self.trajectory_generator.generate_joint_trajectory(
            current_joints['joint_angles'],
            target_joints['joint_angles'],
            duration=1.0
        )

        return {
            'type': 'lift',
            'trajectory': trajectory,
            'gripper_state': 'close',
            'description': f'Lift {object_name}'
        }

    def execute_manipulation_plan(self, plan):
        """Execute the manipulation plan step by step"""
        for step in plan:
            success = self.execute_manipulation_step(step)
            if not success:
                self.get_logger().error(f'Manipulation step failed: {step["description"]}')
                return False
            # Small delay between steps
            time.sleep(0.1)

        return True

    def execute_manipulation_step(self, step):
        """Execute a single manipulation step"""
        if step['type'] == 'approach':
            return self.execute_approach(step)
        elif step['type'] == 'grasp':
            return self.execute_grasp(step)
        elif step['type'] == 'lift':
            return self.execute_lift(step)
        else:
            self.get_logger().warn(f'Unknown manipulation step type: {step["type"]}')
            return False

    def execute_approach(self, step):
        """Execute approach step"""
        self.publish_trajectory(step['trajectory'], 'left')
        self.set_gripper_state(step['gripper_state'])
        return True

    def execute_grasp(self, step):
        """Execute grasp step"""
        self.publish_trajectory(step['trajectory'], 'left')
        self.set_gripper_state(step['gripper_state'])
        self.apply_grasp_force(step.get('grasp_force', self.grasp_force))
        return True

    def execute_lift(self, step):
        """Execute lift step"""
        self.publish_trajectory(step['trajectory'], 'left')
        return True

    def get_current_arm_joints(self, arm_type):
        """Get current joint positions for specified arm"""
        # This would extract from current_joint_states
        # For now, return default positions
        default_angles = [0.0, 0.0, 0.0]  # shoulder, elbow, wrist
        return {'joint_angles': default_angles}

    def publish_trajectory(self, trajectory, arm_type):
        """Publish joint trajectory to specified arm"""
        traj_msg = JointTrajectory()
        traj_msg.joint_names = self.get_arm_joint_names(arm_type)

        for i, joint_angles in enumerate(trajectory[0]):  # trajectory[0] contains the angle arrays
            point = JointTrajectoryPoint()
            point.positions = joint_angles.tolist() if hasattr(joint_angles, 'tolist') else list(joint_angles)
            point.time_from_start.sec = int(trajectory[1][i])  # trajectory[1] contains time vector
            point.time_from_start.nanosec = int((trajectory[1][i] % 1) * 1e9)
            traj_msg.points.append(point)

        if arm_type == 'left':
            self.left_arm_pub.publish(traj_msg)
        else:
            self.right_arm_pub.publish(traj_msg)

    def set_gripper_state(self, state):
        """Set gripper to open or close state"""
        gripper_traj = JointTrajectory()
        gripper_traj.joint_names = ['left_gripper_joint', 'right_gripper_joint']

        point = JointTrajectoryPoint()
        if state == 'open':
            point.positions = [0.05, 0.05]  # Open position
        else:  # close
            point.positions = [0.0, 0.0]    # Closed position
        point.time_from_start.sec = 1
        point.time_from_start.nanosec = 0

        gripper_traj.points.append(point)
        self.gripper_pub.publish(gripper_traj)

    def apply_grasp_force(self, force):
        """Apply specified grasp force"""
        # This would interface with force control system
        self.get_logger().info(f'Applying grasp force: {force}N')

    def get_arm_joint_names(self, arm_type):
        """Get joint names for specified arm"""
        if arm_type == 'left':
            return ['left_shoulder_joint', 'left_elbow_joint', 'left_wrist_joint']
        else:
            return ['right_shoulder_joint', 'right_elbow_joint', 'right_wrist_joint']

    def calculate_lift_pose(self, object_name):
        """Calculate pose for lifting object"""
        if object_name not in self.object_poses:
            raise ValueError(f"Object {object_name} not detected")

        object_pose = self.object_poses[object_name]
        return {
            'position': [
                object_pose['position'][0],
                object_pose['position'][1],
                object_pose['position'][2] + 0.2  # Lift 20cm higher
            ],
            'orientation': object_pose['orientation']
        }

    def publish_status(self, status_msg):
        """Publish manipulation status"""
        status = String()
        status.data = status_msg
        self.status_pub.publish(status)
```

### Grasp Planning and Execution

Grasp planning involves determining optimal grasp points and configurations:

```python
# Grasp planning system
import numpy as np
import math
from scipy.spatial import ConvexHull, distance
import open3d as o3d

class GraspPlanner:
    def __init__(self):
        self.grasp_types = {
            'cylindrical': self.plan_cylindrical_grasp,
            'spherical': self.plan_spherical_grasp,
            'rectangular': self.plan_rectangular_grasp,
            'parallel': self.plan_parallel_grasp
        }
        self.gripper_params = {
            'max_aperture': 0.08,  # meters
            'min_aperture': 0.005,
            'max_force': 50.0      # Newtons
        }

    def determine_grasp_type(self, object_name):
        """Determine appropriate grasp type for object"""
        # In practice, this would use object recognition
        # For now, use simple heuristics based on object name
        object_name_lower = object_name.lower()

        if any(x in object_name_lower for x in ['cup', 'mug', 'bottle', 'can']):
            return 'cylindrical'
        elif any(x in object_name_lower for x in ['ball', 'sphere', 'orb']):
            return 'spherical'
        elif any(x in object_name_lower for x in ['box', 'cube', 'book', 'container']):
            return 'rectangular'
        else:
            return 'parallel'  # Default grasp type

    def calculate_grasp_pose(self, object_pose, grasp_type):
        """Calculate optimal grasp pose for object"""
        if grasp_type in self.grasp_types:
            return self.grasp_types[grasp_type](object_pose)
        else:
            # Default to parallel grasp
            return self.plan_parallel_grasp(object_pose)

    def plan_cylindrical_grasp(self, object_pose):
        """Plan grasp for cylindrical objects"""
        # For cylindrical objects, grasp around the circumference
        pos = object_pose['position']
        ori = object_pose['orientation']

        # Calculate grasp pose: approach perpendicular to cylinder axis
        grasp_pose = {
            'position': [
                pos[0],  # Same x
                pos[1],  # Same y
                pos[2] + 0.05  # Slightly above center
            ],
            'orientation': ori  # Maintain object orientation
        }

        return grasp_pose

    def plan_spherical_grasp(self, object_pose):
        """Plan grasp for spherical objects"""
        pos = object_pose['position']
        ori = object_pose['orientation']

        # Approach from above for spherical objects
        grasp_pose = {
            'position': [
                pos[0],
                pos[1],
                pos[2] + 0.05  # Above center
            ],
            'orientation': [0, 0, 0, 1]  # Default orientation for top grasp
        }

        return grasp_pose

    def plan_rectangular_grasp(self, object_pose):
        """Plan grasp for rectangular objects"""
        pos = object_pose['position']
        ori = object_pose['orientation']

        # Grasp along the longest dimension
        grasp_pose = {
            'position': [
                pos[0],
                pos[1],
                pos[2] + 0.03  # Above center
            ],
            'orientation': ori
        }

        return grasp_pose

    def plan_parallel_grasp(self, object_pose):
        """Plan parallel jaw grasp"""
        pos = object_pose['position']
        ori = object_pose['orientation']

        # Standard parallel grasp approach
        grasp_pose = {
            'position': [
                pos[0],
                pos[1],
                pos[2] + 0.05  # Above object
            ],
            'orientation': [0, 0, 0, 1]  # Default orientation
        }

        return grasp_pose

    def evaluate_grasp_quality(self, grasp_pose, object_mesh):
        """Evaluate the quality of a grasp based on geometric properties"""
        # This would implement grasp quality metrics
        # For now, return a simple quality score
        quality_score = 0.8  # Default quality
        return quality_score

    def generate_grasp_candidates(self, object_mesh):
        """Generate multiple grasp candidates for an object"""
        candidates = []

        # Generate grasp points on the object surface
        surface_points = self.sample_surface_points(object_mesh)

        for point in surface_points:
            # Create potential grasp poses
            grasp_poses = self.generate_grasp_orientations(point)
            for pose in grasp_poses:
                quality = self.evaluate_grasp_quality(pose, object_mesh)
                candidates.append({
                    'pose': pose,
                    'quality': quality,
                    'type': self.select_best_grasp_type(pose)
                })

        # Sort by quality
        candidates.sort(key=lambda x: x['quality'], reverse=True)

        return candidates[:10]  # Return top 10 candidates

    def sample_surface_points(self, object_mesh):
        """Sample points on object surface for grasp planning"""
        # This would use the object mesh to sample surface points
        # For now, return placeholder points
        return [[0.1, 0.0, 0.0], [0.0, 0.1, 0.0], [-0.1, 0.0, 0.0]]

    def generate_grasp_orientations(self, contact_point):
        """Generate possible grasp orientations at a contact point"""
        orientations = []

        # Generate several approach directions
        for angle in [0, math.pi/4, math.pi/2, 3*math.pi/4]:
            # Create orientation for this approach angle
            orientation = self.create_orientation_from_approach(contact_point, angle)
            orientations.append(orientation)

        return orientations

    def create_orientation_from_approach(self, contact_point, approach_angle):
        """Create grasp orientation based on approach direction"""
        # This would calculate proper orientation based on approach
        return {
            'position': contact_point,
            'orientation': [0, 0, 0, 1]  # Default quaternion
        }

    def select_best_grasp_type(self, grasp_pose):
        """Select the best grasp type for a given pose"""
        # Analyze the local geometry at the grasp point
        # Return the most appropriate grasp type
        return 'parallel'

    def validate_grasp_feasibility(self, grasp_pose, object_dims):
        """Validate if grasp is feasible given object dimensions and gripper limits"""
        width = object_dims.get('width', 0.1)
        height = object_dims.get('height', 0.1)
        depth = object_dims.get('depth', 0.1)

        # Check if object fits within gripper limits
        min_dim = min(width, height, depth)
        max_dim = max(width, height, depth)

        if min_dim < self.gripper_params['min_aperture']:
            return False  # Too small
        if max_dim > self.gripper_params['max_aperture']:
            return False  # Too large

        return True

    def plan_stable_grasp(self, object_pose, object_dims):
        """Plan a stable grasp considering object properties"""
        # Plan grasp at the object's center of mass or stable points
        stable_grasp = self.calculate_stable_grasp_point(object_pose, object_dims)
        return stable_grasp

    def calculate_stable_grasp_point(self, object_pose, object_dims):
        """Calculate stable grasp point based on object geometry"""
        pos = object_pose['position']
        ori = object_pose['orientation']

        # For stability, grasp near the center of the object
        stable_pose = {
            'position': [
                pos[0],
                pos[1],
                pos[2] + object_dims.get('height', 0.1) * 0.3  # 30% up from bottom
            ],
            'orientation': ori
        }

        return stable_pose
```

## Advanced Manipulation Techniques

### Bimanual Manipulation

Coordinated manipulation using both arms:

```python
# Bimanual manipulation controller
class BimanualManipulationController:
    def __init__(self):
        self.left_arm_controller = SingleArmController('left')
        self.right_arm_controller = SingleArmController('right')
        self.coordinator = BimanualCoordinator()

    def execute_bimanual_task(self, task_description):
        """Execute task requiring both arms"""
        task = self.parse_bimanual_task(task_description)

        if task['type'] == 'lifting':
            return self.execute_lift_with_both_arms(task)
        elif task['type'] == 'assembly':
            return self.execute_assembly_task(task)
        elif task['type'] == 'repositioning':
            return self.execute_repositioning_task(task)
        else:
            return self.execute_coordinated_task(task)

    def parse_bimanual_task(self, task_description):
        """Parse bimanual task description"""
        task = {
            'type': 'coordinated',
            'left_arm_task': None,
            'right_arm_task': None,
            'coordination_required': True
        }

        # Parse based on task keywords
        desc_lower = task_description.lower()
        if 'lift' in desc_lower or 'carry' in desc_lower:
            task['type'] = 'lifting'
        elif 'assemble' in desc_lower or 'build' in desc_lower:
            task['type'] = 'assembly'
        elif 'move' in desc_lower and ('both' in desc_lower or 'two' in desc_lower):
            task['type'] = 'repositioning'

        return task

    def execute_lift_with_both_arms(self, task):
        """Execute lifting task with both arms"""
        # Calculate optimal grasp points for both hands
        left_grasp, right_grasp = self.calculate_symmetric_grasp_points(task['object'])

        # Plan trajectories for both arms
        left_traj = self.left_arm_controller.plan_trajectory_to_pose(left_grasp)
        right_traj = self.right_arm_controller.plan_trajectory_to_pose(right_grasp)

        # Execute coordinated grasp
        self.coordinator.execute_coordinated_grasp(left_traj, right_traj)

        # Lift object
        lift_height = task['object']['height'] + 0.2  # Lift 20cm above object
        left_lift_pose = self.calculate_lift_pose(left_grasp, lift_height)
        right_lift_pose = self.calculate_lift_pose(right_grasp, lift_height)

        self.coordinator.execute_coordinated_lift(left_lift_pose, right_lift_pose)

        return True

    def execute_assembly_task(self, task):
        """Execute assembly task with both arms"""
        # Example: inserting a peg into a hole
        # Left arm holds the object with hole
        # Right arm manipulates the peg

        left_hold_pose = task['left_hold_pose']
        right_manipulation_pose = task['right_manipulation_pose']

        # Coordinate the insertion motion
        return self.coordinator.execute_insertion_task(
            left_hold_pose, right_manipulation_pose
        )

    def execute_repositioning_task(self, task):
        """Execute object repositioning with both arms"""
        # Calculate approach poses for both arms
        left_approach, right_approach = self.calculate_approach_poses(task['object'])

        # Grasp the object
        self.coordinator.execute_coordinated_grasp(left_approach, right_approach)

        # Move to target location
        target_pose = task['target_location']
        self.coordinator.move_object_to_target(target_pose)

        # Release at target
        self.coordinator.execute_coordinated_release()

        return True

    def execute_coordinated_task(self, task):
        """Execute general coordinated task"""
        # Execute different tasks with each arm simultaneously
        left_future = self.left_arm_controller.execute_async(task['left_arm_task'])
        right_future = self.right_arm_controller.execute_async(task['right_arm_task'])

        # Wait for both to complete
        left_result = left_future.result()
        right_result = right_future.result()

        return left_result and right_result

    def calculate_symmetric_grasp_points(self, object_info):
        """Calculate symmetric grasp points for large objects"""
        # Calculate grasp points on opposite sides of the object
        center = object_info['center']
        size = object_info['size']

        left_grasp = {
            'position': [center[0] - size[0]/2, center[1], center[2]],
            'orientation': [0, 0, 0, 1]
        }

        right_grasp = {
            'position': [center[0] + size[0]/2, center[1], center[2]],
            'orientation': [0, 0, 0, 1]
        }

        return left_grasp, right_grasp

    def calculate_approach_poses(self, object_info):
        """Calculate approach poses for bimanual grasp"""
        # Calculate approach from different directions
        center = object_info['center']

        left_approach = {
            'position': [center[0] - 0.1, center[1], center[2] + 0.05],
            'orientation': [0, 0, 0, 1]
        }

        right_approach = {
            'position': [center[0] + 0.1, center[1], center[2] + 0.05],
            'orientation': [0, 0, 0, 1]
        }

        return left_approach, right_approach

    def calculate_lift_pose(self, grasp_pose, lift_height):
        """Calculate lift pose for bimanual lifting"""
        lift_pose = grasp_pose.copy()
        lift_pose['position'][2] = lift_height
        return lift_pose

class SingleArmController:
    def __init__(self, arm_side):
        self.arm_side = arm_side
        self.kinematics = HumanoidArmKinematics()
        self.trajectory_generator = HumanoidTrajectoryGenerator()

    def plan_trajectory_to_pose(self, target_pose):
        """Plan trajectory to reach target pose"""
        # Get current joint configuration
        current_joints = self.get_current_joints()

        # Solve inverse kinematics
        ik_result = self.kinematics.inverse_kinematics(target_pose, f'{self.arm_side}_arm')

        if ik_result['success']:
            # Generate trajectory
            trajectory = self.trajectory_generator.generate_joint_trajectory(
                current_joints,
                ik_result['joint_angles'],
                duration=2.0
            )
            return trajectory
        else:
            raise Exception(f"Cannot reach pose with {self.arm_side} arm")

    def get_current_joints(self):
        """Get current joint configuration"""
        # This would interface with actual joint state
        return [0.0, 0.0, 0.0]  # Default positions

    def execute_async(self, task):
        """Execute task asynchronously"""
        # This would return a future object
        import concurrent.futures
        return concurrent.futures.Future()

class BimanualCoordinator:
    def __init__(self):
        self.synchronization_threshold = 0.1  # seconds

    def execute_coordinated_grasp(self, left_traj, right_traj):
        """Execute coordinated grasp with both arms"""
        # Execute both trajectories with tight synchronization
        # This would involve real-time coordination
        pass

    def execute_coordinated_lift(self, left_pose, right_pose):
        """Execute coordinated lift motion"""
        # Move both arms in coordinated manner
        pass

    def execute_insertion_task(self, hold_pose, manipulation_pose):
        """Execute insertion task with coordinated arms"""
        # Complex task requiring precise coordination
        # Hold object steady while manipulating another
        pass

    def move_object_to_target(self, target_pose):
        """Move object to target location with both arms"""
        # Calculate coordinated motion for both arms
        pass

    def execute_coordinated_release(self):
        """Execute coordinated release of object"""
        # Release object with both arms simultaneously
        pass
```

### Force-Controlled Manipulation

Implementing force control for delicate manipulation:

```python
# Force-controlled manipulation
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import WrenchStamped, Twist
from sensor_msgs.msg import JointState
import numpy as np
import math

class ForceController(Node):
    def __init__(self):
        super().__init__('force_controller')

        # Publishers and subscribers
        self.wrench_sub = self.create_subscription(
            WrenchStamped, '/wrench/filtered', self.wrench_callback, 10
        )
        self.cmd_pub = self.create_publisher(Twist, '/cartesian_cmd', 10)

        # Force control parameters
        self.current_wrench = np.zeros(6)  # [fx, fy, fz, tx, ty, tz]
        self.desired_force = np.zeros(6)
        self.force_tolerance = 0.5  # Newtons
        self.impedance_params = {
            'stiffness': np.diag([1000, 1000, 1000, 100, 100, 100]),
            'damping': np.diag([100, 100, 100, 10, 10, 10])
        }

        # Force control state
        self.force_control_active = False
        self.compliance_mode = 'position'  # position, force, impedance

    def wrench_callback(self, msg: WrenchStamped):
        """Update current wrench measurements"""
        self.current_wrench = np.array([
            msg.wrench.force.x,
            msg.wrench.force.y,
            msg.wrench.force.z,
            msg.wrench.torque.x,
            msg.wrench.torque.y,
            msg.wrench.torque.z
        ])

    def enable_force_control(self, mode='impedance'):
        """Enable force control mode"""
        self.compliance_mode = mode
        self.force_control_active = True
        self.get_logger().info(f'Force control enabled in {mode} mode')

    def disable_force_control(self):
        """Disable force control"""
        self.force_control_active = False
        self.compliance_mode = 'position'
        self.get_logger().info('Force control disabled')

    def set_desired_force(self, force_vector):
        """Set desired force/torque vector"""
        self.desired_force = np.array(force_vector)
        self.get_logger().info(f'Set desired force: {force_vector}')

    def force_control_loop(self, dt=0.01):
        """Main force control loop"""
        if not self.force_control_active:
            return

        # Calculate force error
        force_error = self.desired_force - self.current_wrench

        if self.compliance_mode == 'force':
            # Direct force control
            control_output = self.direct_force_control(force_error)
        elif self.compliance_mode == 'impedance':
            # Impedance control
            control_output = self.impedance_control(force_error)
        else:
            # Position control
            control_output = self.position_control(force_error)

        # Publish control command
        self.publish_control_command(control_output)

    def direct_force_control(self, force_error):
        """Direct force control implementation"""
        # Simple proportional control
        kp = 1.0
        control_output = kp * force_error
        return control_output

    def impedance_control(self, force_error):
        """Impedance control implementation"""
        # Calculate desired motion based on force error
        # x_ddot = M^(-1) * (F_desired - F_current - B*x_dot - K*x)
        # For simplicity, assuming desired position is current position
        desired_acceleration = np.linalg.inv(self.impedance_params['stiffness']) @ force_error
        return desired_acceleration

    def position_control(self, force_error):
        """Position control with force feedback"""
        # Use force feedback to modify position commands
        # This would integrate with position controller
        return np.zeros(6)

    def publish_control_command(self, control_output):
        """Publish control command to manipulator"""
        cmd = Twist()
        cmd.linear.x = float(control_output[0])
        cmd.linear.y = float(control_output[1])
        cmd.linear.z = float(control_output[2])
        cmd.angular.x = float(control_output[3])
        cmd.angular.y = float(control_output[4])
        cmd.angular.z = float(control_output[5])

        self.cmd_pub.publish(cmd)

    def execute_delicate_manipulation(self, target_force_profile):
        """Execute manipulation with specific force profile"""
        self.enable_force_control('impedance')

        for force_target in target_force_profile:
            self.set_desired_force(force_target)
            # Wait for force to be achieved
            self.wait_for_force_convergence()

    def wait_for_force_convergence(self, timeout=5.0):
        """Wait for forces to converge to desired values"""
        start_time = time.time()
        while time.time() - start_time < timeout:
            force_error = np.abs(self.desired_force - self.current_wrench)
            if np.all(force_error < self.force_tolerance):
                return True
            time.sleep(0.01)
        return False

    def admittance_control(self, external_wrench, desired_motion):
        """Implement admittance control for compliant motion"""
        # Admittance control: v = A * (F_external - F_desired)
        # where A is the admittance matrix (inverse of impedance)
        admittance_matrix = np.linalg.inv(self.impedance_params['stiffness'])
        motion_correction = admittance_matrix @ (external_wrench - self.desired_force)
        return desired_motion + motion_correction

class CompliantGraspingController:
    def __init__(self):
        self.force_controller = ForceController()
        self.contact_force_threshold = 5.0  # Newtons
        self.max_grasp_force = 30.0
        self.slip_detection_threshold = 10.0  # Change in force over time

    def compliant_grasp(self, object_pose, grasp_type='cylindrical'):
        """Execute compliant grasp with force feedback"""
        # Approach object with compliance
        self.force_controller.enable_force_control('impedance')
        self.force_controller.set_desired_force([0, 0, 0, 0, 0, 0])

        # Execute approach trajectory
        approach_trajectory = self.generate_approach_trajectory(object_pose)
        self.execute_trajectory_with_force_feedback(approach_trajectory)

        # Detect contact
        if self.detect_contact():
            self.get_logger().info('Contact detected, switching to force control')
            # Apply controlled grasp force
            self.apply_controlled_grasp_force()
        else:
            self.get_logger().warn('No contact detected during approach')

    def detect_contact(self):
        """Detect contact based on force measurements"""
        # Monitor force changes to detect contact
        initial_force = self.force_controller.current_wrench.copy()
        time.sleep(0.1)  # Small delay to observe force change
        current_force = self.force_controller.current_wrench

        force_change = np.linalg.norm(current_force - initial_force)
        return force_change > self.contact_force_threshold

    def apply_controlled_grasp_force(self):
        """Apply controlled grasp force with monitoring"""
        target_force = 15.0  # Start with moderate force
        self.force_controller.set_desired_force([0, 0, -target_force, 0, 0, 0])

        # Monitor for slip or excessive force
        start_time = time.time()
        while time.time() - start_time < 2.0:  # 2 second grasp attempt
            if self.detect_slip():
                self.get_logger().warn('Slip detected, adjusting grasp force')
                target_force = min(target_force * 1.2, self.max_grasp_force)
                self.force_controller.set_desired_force([0, 0, -target_force, 0, 0, 0])
            elif self.excessive_force():
                self.get_logger().warn('Excessive force detected')
                break
            time.sleep(0.01)

    def detect_slip(self):
        """Detect potential slip based on force/torque changes"""
        # Implement slip detection algorithm
        # This could use force derivative, torque changes, etc.
        return False

    def excessive_force(self):
        """Check if forces exceed safe limits"""
        current_force = np.abs(self.force_controller.current_wrench[:3])
        return np.any(current_force > self.max_grasp_force)

    def generate_approach_trajectory(self, target_pose):
        """Generate compliant approach trajectory"""
        # Generate trajectory that maintains compliance during approach
        pass

    def execute_trajectory_with_force_feedback(self, trajectory):
        """Execute trajectory while monitoring force feedback"""
        # Execute trajectory point by point with force monitoring
        pass
```

## Grasping Strategies and Object Properties

### Object-Centric Grasping

Adapting grasping strategies based on object properties:

```python
# Object-centric grasping strategies
class ObjectCentricGrasping:
    def __init__(self):
        self.object_database = self.initialize_object_database()
        self.grasp_strategies = {
            'fragile': self.fragile_object_grasp,
            'heavy': self.heavy_object_grasp,
            'irregular': self.irregular_object_grasp,
            'small': self.small_object_grasp,
            'large': self.large_object_grasp
        }

    def initialize_object_database(self):
        """Initialize database of object properties"""
        return {
            'glass_cup': {
                'weight': 0.3,  # kg
                'fragility': 'high',
                'shape': 'cylindrical',
                'size': [0.08, 0.08, 0.1],  # width, depth, height
                'friction': 0.5,
                'center_of_mass': [0, 0, 0.05]
            },
            'plastic_bottle': {
                'weight': 0.5,
                'fragility': 'low',
                'shape': 'cylindrical',
                'size': [0.07, 0.07, 0.25],
                'friction': 0.4,
                'center_of_mass': [0, 0, 0.125]
            },
            'wooden_block': {
                'weight': 1.0,
                'fragility': 'low',
                'shape': 'rectangular',
                'size': [0.1, 0.05, 0.05],
                'friction': 0.7,
                'center_of_mass': [0, 0, 0.025]
            },
            'metal_tool': {
                'weight': 0.8,
                'fragility': 'medium',
                'shape': 'irregular',
                'size': [0.15, 0.03, 0.02],
                'friction': 0.6,
                'center_of_mass': [0.05, 0, 0]  # Biased toward one end
            }
        }

    def select_grasping_strategy(self, object_name):
        """Select appropriate grasping strategy based on object properties"""
        if object_name not in self.object_database:
            return 'default'

        obj_props = self.object_database[object_name]
        weight = obj_props['weight']
        fragility = obj_props['fragility']
        shape = obj_props['shape']

        if fragility == 'high':
            return 'fragile'
        elif weight > 2.0:
            return 'heavy'
        elif shape == 'irregular':
            return 'irregular'
        elif self.is_small_object(obj_props):
            return 'small'
        elif self.is_large_object(obj_props):
            return 'large'
        else:
            return 'default'

    def is_small_object(self, obj_props):
        """Check if object is small"""
        size = obj_props['size']
        max_dim = max(size)
        return max_dim < 0.05  # Less than 5cm

    def is_large_object(self, obj_props):
        """Check if object is large"""
        size = obj_props['size']
        max_dim = max(size)
        return max_dim > 0.2  # Greater than 20cm

    def fragile_object_grasp(self, object_info):
        """Grasping strategy for fragile objects"""
        strategy = {
            'approach_speed': 0.05,  # Slow approach
            'grasp_force': 5.0,      # Light grasp
            'grip_type': 'three_finger',  # Distribute force
            'contact_points': self.calculate_optimal_contact_points(object_info, 'fragile'),
            'motion_profile': 'smooth',
            'safety_margin': 0.3
        }
        return strategy

    def heavy_object_grasp(self, object_info):
        """Grasping strategy for heavy objects"""
        strategy = {
            'approach_speed': 0.1,   # Moderate approach
            'grasp_force': 40.0,     # Firm grasp
            'grip_type': 'power_grasp',  # Maximum force
            'contact_points': self.calculate_optimal_contact_points(object_info, 'heavy'),
            'motion_profile': 'controlled',
            'safety_margin': 0.8
        }
        return strategy

    def irregular_object_grasp(self, object_info):
        """Grasping strategy for irregular objects"""
        strategy = {
            'approach_speed': 0.08,
            'grasp_force': 20.0,
            'grip_type': 'adaptive',
            'contact_points': self.calculate_adaptive_contact_points(object_info),
            'motion_profile': 'adaptive',
            'safety_margin': 0.5
        }
        return strategy

    def small_object_grasp(self, object_info):
        """Grasping strategy for small objects"""
        strategy = {
            'approach_speed': 0.03,
            'grasp_force': 2.0,
            'grip_type': 'precision',
            'contact_points': self.calculate_precision_contact_points(object_info),
            'motion_profile': 'precise',
            'safety_margin': 0.2
        }
        return strategy

    def large_object_grasp(self, object_info):
        """Grasping strategy for large objects"""
        strategy = {
            'approach_speed': 0.15,
            'grasp_force': 50.0,
            'grip_type': 'bimanual',
            'contact_points': self.calculate_bimanual_contact_points(object_info),
            'motion_profile': 'coordinated',
            'safety_margin': 0.9
        }
        return strategy

    def calculate_optimal_contact_points(self, object_info, object_type):
        """Calculate optimal contact points for grasping"""
        # This would use geometric analysis of the object
        # For now, return basic contact points
        if object_type == 'fragile':
            # Use multiple contact points to distribute force
            return [
                [0.02, 0, 0.02],   # Point 1
                [-0.02, 0, 0.02],  # Point 2
                [0, 0.02, 0.02],   # Point 3
                [0, -0.02, 0.02]   # Point 4
            ]
        else:
            # Standard two-point grasp
            return [
                [0.03, 0, 0],   # Left contact
                [-0.03, 0, 0]   # Right contact
            ]

    def calculate_adaptive_contact_points(self, object_info):
        """Calculate contact points for irregular objects"""
        # This would analyze the object's shape and find stable grasp points
        return [
            [0.05, 0.02, 0.01],
            [-0.04, -0.03, 0.02],
            [0.01, 0.04, -0.01]
        ]

    def calculate_precision_contact_points(self, object_info):
        """Calculate contact points for precision grasping"""
        # Minimal contact points for precision
        return [
            [0.005, 0, 0],
            [-0.005, 0, 0]
        ]

    def calculate_bimanual_contact_points(self, object_info):
        """Calculate contact points for bimanual grasping"""
        # Contact points for both hands
        size = object_info['size']
        half_width = size[0] / 2

        return {
            'left_hand': [[half_width - 0.05, 0, 0]],
            'right_hand': [[-half_width + 0.05, 0, 0]]
        }

    def execute_object_specific_grasp(self, object_name, object_pose):
        """Execute grasp adapted to specific object"""
        strategy_type = self.select_grasping_strategy(object_name)
        strategy = self.grasp_strategies[strategy_type](self.object_database[object_name])

        # Execute the strategy
        return self.execute_grasp_with_strategy(object_pose, strategy)

    def execute_grasp_with_strategy(self, object_pose, strategy):
        """Execute grasp using provided strategy"""
        # Apply approach speed
        approach_speed = strategy['approach_speed']

        # Plan grasp based on contact points
        contact_points = strategy['contact_points']

        # Execute with appropriate force
        grasp_force = strategy['grasp_force']

        # Return execution result
        return {
            'success': True,
            'applied_force': grasp_force,
            'contact_points': contact_points,
            'strategy_used': strategy
        }

    def adapt_grasp_for_object_properties(self, object_info):
        """Adapt general grasp based on specific object properties"""
        # Adjust grasp parameters based on object's specific properties
        adjustments = {}

        # Adjust for weight
        if object_info['weight'] > 1.0:
            adjustments['force_multiplier'] = 1.5
        elif object_info['weight'] < 0.2:
            adjustments['force_multiplier'] = 0.5

        # Adjust for fragility
        if object_info['fragility'] == 'high':
            adjustments['safety_factor'] = 0.3
            adjustments['approach_speed_factor'] = 0.5

        # Adjust for friction
        if object_info['friction'] < 0.3:
            adjustments['grasp_force_increase'] = 1.3

        # Adjust for shape
        if object_info['shape'] == 'spherical':
            adjustments['grip_type'] = 'spherical'

        return adjustments

    def validate_grasp_stability(self, object_info, grasp_configuration):
        """Validate if grasp is stable for the object"""
        # Calculate grasp stability metrics
        stability_score = self.calculate_grasp_stability(object_info, grasp_configuration)

        # Check force distribution
        force_distribution_ok = self.check_force_distribution(object_info, grasp_configuration)

        # Check torque balance
        torque_balance_ok = self.check_torque_balance(object_info, grasp_configuration)

        return stability_score > 0.7 and force_distribution_ok and torque_balance_ok

    def calculate_grasp_stability(self, object_info, grasp_configuration):
        """Calculate numerical stability score for grasp"""
        # Implement grasp stability calculation
        # This would consider friction cones, force closure, etc.
        return 0.8  # Placeholder stability score

    def check_force_distribution(self, object_info, grasp_configuration):
        """Check if forces are properly distributed"""
        # Verify that grasp forces don't exceed material limits
        return True

    def check_torque_balance(self, object_info, grasp_configuration):
        """Check if torques are balanced around center of mass"""
        # Verify that the grasp doesn't cause unwanted rotation
        return True
```

### Adaptive Grasping and Learning

Implementing adaptive grasping that improves over time:

```python
# Adaptive grasping with learning
class AdaptiveGraspingSystem:
    def __init__(self):
        self.experience_database = []
        self.success_rate_tracker = {}
        self.adaptation_engine = GraspAdaptationEngine()

    def execute_grasp_with_learning(self, object_info, initial_grasp):
        """Execute grasp and learn from the experience"""
        # Execute initial grasp
        result = self.execute_grasp(initial_grasp)

        # Record experience
        experience = {
            'object_info': object_info,
            'grasp_configuration': initial_grasp,
            'result': result,
            'timestamp': time.time()
        }

        self.experience_database.append(experience)

        # Update success rate tracking
        object_type = object_info.get('type', 'unknown')
        if object_type not in self.success_rate_tracker:
            self.success_rate_tracker[object_type] = {'success': 0, 'attempts': 0}

        self.success_rate_tracker[object_type]['attempts'] += 1
        if result['success']:
            self.success_rate_tracker[object_type]['success'] += 1

        # Adapt future grasps based on experience
        if len(self.experience_database) > 10:  # Minimum experiences for adaptation
            adapted_grasp = self.adapt_grasp_for_object(object_info, initial_grasp)
            return result, adapted_grasp

        return result, initial_grasp

    def adapt_grasp_for_object(self, object_info, current_grasp):
        """Adapt grasp based on past experiences with similar objects"""
        # Find similar experiences
        similar_experiences = self.find_similar_experiences(object_info)

        if not similar_experiences:
            return current_grasp

        # Analyze successful patterns
        successful_configurations = [exp for exp in similar_experiences if exp['result']['success']]

        if successful_configurations:
            # Adapt based on successful configurations
            adapted_grasp = self.adapt_based_on_success(successful_configurations, current_grasp)
        else:
            # Adapt based on all experiences to avoid failures
            adapted_grasp = self.adapt_to_avoid_failures(similar_experiences, current_grasp)

        return adapted_grasp

    def find_similar_experiences(self, object_info):
        """Find experiences with similar objects"""
        similar = []
        for experience in self.experience_database:
            if self.objects_are_similar(object_info, experience['object_info']):
                similar.append(experience)
        return similar

    def objects_are_similar(self, obj1, obj2):
        """Determine if two objects are similar enough for experience transfer"""
        # Compare object properties
        type_match = obj1.get('type') == obj2.get('type')
        size_similar = self.sizes_are_similar(obj1.get('size'), obj2.get('size'))
        weight_similar = abs(obj1.get('weight', 0) - obj2.get('weight', 0)) < 0.2
        fragility_match = obj1.get('fragility') == obj2.get('fragility')

        return type_match and size_similar and weight_similar and fragility_match

    def sizes_are_similar(self, size1, size2):
        """Check if object sizes are similar"""
        if not size1 or not size2:
            return False

        size_diff = np.array(size1) - np.array(size2)
        return np.linalg.norm(size_diff) < 0.05  # 5cm tolerance

    def adapt_based_on_success(self, successful_experiences, current_grasp):
        """Adapt grasp based on successful experiences"""
        # Calculate average successful configuration
        successful_configs = [exp['grasp_configuration'] for exp in successful_experiences]

        # This is a simplified adaptation - in practice, this would be more sophisticated
        adapted_grasp = current_grasp.copy()

        # Adjust based on successful patterns
        avg_force = np.mean([config.get('grasp_force', 20.0) for config in successful_configs])
        adapted_grasp['grasp_force'] = avg_force

        return adapted_grasp

    def adapt_to_avoid_failures(self, all_experiences, current_grasp):
        """Adapt grasp to avoid known failure patterns"""
        failed_experiences = [exp for exp in all_experiences if not exp['result']['success']]

        adapted_grasp = current_grasp.copy()

        # If failures were due to insufficient force, increase force
        force_failure = any('force' in exp['result'].get('failure_reason', '') for exp in failed_experiences)
        if force_failure:
            adapted_grasp['grasp_force'] = min(adapted_grasp['grasp_force'] * 1.5, 50.0)

        # If failures were due to slip, improve contact points
        slip_failure = any('slip' in exp['result'].get('failure_reason', '') for exp in failed_experiences)
        if slip_failure:
            adapted_grasp['contact_points'] = self.improve_contact_points(adapted_grasp['contact_points'])

        return adapted_grasp

    def improve_contact_points(self, current_points):
        """Improve contact points to prevent slip"""
        # Add more contact points or adjust positions
        improved_points = current_points.copy()
        # Add central support point
        center_point = np.mean(current_points, axis=0)
        improved_points.append(center_point.tolist())
        return improved_points

    def execute_grasp(self, grasp_configuration):
        """Execute a grasp configuration"""
        # This would interface with actual robot
        # For simulation, return success based on grasp quality
        grasp_quality = self.estimate_grasp_quality(grasp_configuration)
        success = np.random.random() < grasp_quality  # Simulated success based on quality

        return {
            'success': success,
            'grasp_quality': grasp_quality,
            'applied_force': grasp_configuration.get('grasp_force', 20.0)
        }

    def estimate_grasp_quality(self, grasp_configuration):
        """Estimate grasp quality"""
        # Simplified quality estimation
        force = grasp_configuration.get('grasp_force', 20.0)
        # Quality increases with appropriate force
        quality = min(force / 50.0, 1.0)  # Normalize to [0,1]
        return quality

    def get_success_rate_for_object_type(self, object_type):
        """Get success rate for specific object type"""
        if object_type in self.success_rate_tracker:
            tracker = self.success_rate_tracker[object_type]
            if tracker['attempts'] > 0:
                return tracker['success'] / tracker['attempts']
        return 0.0

    def get_learning_recommendations(self):
        """Get recommendations based on learning"""
        recommendations = []

        for obj_type, tracker in self.success_rate_tracker.items():
            if tracker['attempts'] >= 5:  # Enough data for meaningful rate
                success_rate = tracker['success'] / tracker['attempts']
                if success_rate < 0.7:  # Below acceptable threshold
                    recommendations.append({
                        'object_type': obj_type,
                        'success_rate': success_rate,
                        'recommendation': 'Increase grasp force and improve contact points'
                    })

        return recommendations

class GraspAdaptationEngine:
    def __init__(self):
        self.adaptation_rules = self.define_adaptation_rules()

    def define_adaptation_rules(self):
        """Define rules for grasp adaptation"""
        return {
            'low_success_rate': self.adapt_for_low_success,
            'object_slip': self.adapt_for_slip,
            'object_drop': self.adapt_for_drop,
            'gripper_sliding': self.adapt_for_sliding
        }

    def adapt_for_low_success(self, object_info, current_grasp):
        """Adapt when success rate is low"""
        adapted_grasp = current_grasp.copy()
        adapted_grasp['grasp_force'] *= 1.2  # Increase force
        adapted_grasp['approach_speed'] *= 0.8  # Slower approach
        return adapted_grasp

    def adapt_for_slip(self, object_info, current_grasp):
        """Adapt when objects slip during grasp"""
        adapted_grasp = current_grasp.copy()
        adapted_grasp['grasp_force'] *= 1.5  # Significantly increase force
        adapted_grasp['contact_points'] = self.add_friction_enhancement_points(
            adapted_grasp['contact_points']
        )
        return adapted_grasp

    def adapt_for_drop(self, object_info, current_grasp):
        """Adapt when objects are dropped after grasp"""
        adapted_grasp = current_grasp.copy()
        adapted_grasp['grasp_force'] *= 1.3  # Increase holding force
        adapted_grasp['motion_profile'] = 'conservative'  # Slower, more careful motion
        return adapted_grasp

    def adapt_for_sliding(self, object_info, current_grasp):
        """Adapt when gripper slides on object surface"""
        adapted_grasp = current_grasp.copy()
        adapted_grasp['contact_points'] = self.add_perpendicular_contact_points(
            adapted_grasp['contact_points']
        )
        adapted_grasp['grip_type'] = 'friction_optimized'
        return adapted_grasp

    def add_friction_enhancement_points(self, contact_points):
        """Add contact points to enhance friction"""
        enhanced_points = contact_points.copy()
        # Add points that create friction in multiple directions
        return enhanced_points

    def add_perpendicular_contact_points(self, contact_points):
        """Add contact points perpendicular to sliding direction"""
        perpendicular_points = contact_points.copy()
        # Add points that grip perpendicular to potential sliding
        return perpendicular_points
```

## Learning Outcomes for Instructors

### Module Learning Outcomes
By the end of this section, students will be able to:
- Implement manipulation control systems for humanoid robots
- Plan and execute grasping strategies for different object types
- Apply force control for compliant manipulation
- Adapt grasping strategies based on object properties and learning

### Assessment Guidelines
- **Knowledge Assessment**: Students explain manipulation principles and grasp planning
- **Application Assessment**: Students implement a complete manipulation pipeline
- **Adaptation Assessment**: Students create adaptive grasping systems

### Curriculum Planning Resources
- **Prerequisites**: Understanding of kinematics, control theory, and basic robotics
- **Duration**: 5-6 hours for complete understanding
- **Instructor Notes**: Provide access to robotic platforms with force/torque sensing

## Summary

**Topic**: Manipulation and Grasping
**Key Concepts**: Grasp Planning, Force Control, Bimanual Manipulation, Adaptive Grasping
**Technical Elements**: Kinematic Control, Force Feedback, Object Recognition, Trajectory Planning
**Grasp Strategies**: Object-Centric, Compliant, Multi-Finger, Learning-Based
**Learning Objectives**: Implement Manipulation, Plan Grasps, Apply Force Control, Adapt Strategies
**Target Audience**: Students learning robotic manipulation
**Assessment Methods**: Knowledge, Application, and Adaptation assessments
**Duration**: 5-6 hours