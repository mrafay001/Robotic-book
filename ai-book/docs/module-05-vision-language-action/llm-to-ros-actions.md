---
sidebar_position: 4
title: LLM to ROS Actions
description: Understanding how Large Language Models interface with ROS 2 for robotic action execution
keywords: [Large Language Models, LLM, ROS 2, Action Execution, Natural Language Interface, Robot Control]
---

# LLM to ROS Actions

Large Language Models (LLMs) represent a breakthrough in natural language understanding and generation. When integrated with ROS 2, they enable sophisticated natural language interfaces that can translate high-level human instructions into executable robotic actions, making robots more accessible and intuitive to use.

## LLM Integration Architecture

### Overview of LLM-ROS Interface

The integration of Large Language Models with ROS 2 creates a bridge between natural language understanding and robotic action execution:

```python
# LLM-ROS integration interface
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Twist
from sensor_msgs.msg import JointState
from action_msgs.msg import GoalStatus
from rclpy.action import ActionServer, ActionClient
from openai import OpenAI
import json
import time

class LLMROSInterface(Node):
    def __init__(self):
        super().__init__('llm_ros_interface')

        # Publishers for ROS commands
        self.cmd_vel_pub = self.create_publisher(Twist, '/cmd_vel', 10)
        self.joint_cmd_pub = self.create_publisher(JointState, '/joint_commands', 10)

        # Subscribers for robot state
        self.robot_state_sub = self.create_subscription(
            JointState, '/joint_states', self.robot_state_callback, 10
        )

        # LLM client initialization
        self.llm_client = self.initialize_llm_client()

        # Action server for LLM commands
        self.llm_command_server = ActionServer(
            self,
            LLMCommand,  # Custom action type
            'llm_command',
            self.execute_llm_command
        )

        # State tracking
        self.robot_state = {}
        self.llm_history = []

        self.get_logger().info('LLM-ROS interface initialized')

    def initialize_llm_client(self):
        """Initialize LLM client (OpenAI, Anthropic, etc.)"""
        try:
            # Using OpenAI as example
            client = OpenAI(
                api_key=self.get_parameter('openai_api_key').value or 'your-api-key'
            )
            return client
        except Exception as e:
            self.get_logger().error(f'Failed to initialize LLM client: {e}')
            return None

    def robot_state_callback(self, msg: JointState):
        """Update robot state from joint states"""
        for i, name in enumerate(msg.name):
            if i < len(msg.position):
                self.robot_state[name] = {
                    'position': msg.position[i],
                    'velocity': msg.velocity[i] if i < len(msg.velocity) else 0.0,
                    'effort': msg.effort[i] if i < len(msg.effort) else 0.0
                }

    def execute_llm_command(self, goal_handle):
        """Execute command from LLM"""
        self.get_logger().info(f'Executing LLM command: {goal_handle.request.instruction}')

        feedback_msg = LLMCommand.Feedback()
        result_msg = LLMCommand.Result()

        try:
            # Process instruction with LLM
            actions = self.process_with_llm(goal_handle.request.instruction)

            # Execute actions
            success = self.execute_parsed_actions(actions)

            if success:
                result_msg.success = True
                result_msg.message = "Command executed successfully"
                goal_handle.succeed()
            else:
                result_msg.success = False
                result_msg.message = "Command execution failed"
                goal_handle.abort()

        except Exception as e:
            self.get_logger().error(f'LLM command execution error: {e}')
            result_msg.success = False
            result_msg.message = f"Execution error: {str(e)}"
            goal_handle.abort()

        return result_msg

    def process_with_llm(self, instruction: str):
        """Process instruction with LLM to generate actions"""
        if not self.llm_client:
            raise Exception("LLM client not initialized")

        # Prepare context for LLM
        context = self.build_context(instruction)

        # Create LLM prompt
        prompt = self.create_llm_prompt(instruction, context)

        try:
            # Call LLM
            response = self.llm_client.chat.completions.create(
                model="gpt-4-turbo",
                messages=[
                    {"role": "system", "content": self.get_system_prompt()},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.1,
                max_tokens=500
            )

            # Parse LLM response
            actions = self.parse_llm_response(response.choices[0].message.content)
            return actions

        except Exception as e:
            self.get_logger().error(f'LLM processing error: {e}')
            return []

    def build_context(self, instruction: str):
        """Build context for LLM including robot state and environment"""
        context = {
            'robot_state': self.robot_state,
            'available_actions': self.get_available_actions(),
            'environment_info': self.get_environment_info(),
            'current_time': time.time(),
            'instruction': instruction
        }
        return context

    def create_llm_prompt(self, instruction: str, context: dict):
        """Create prompt for LLM with proper formatting"""
        prompt = f"""
        You are a robot controller. Your task is to interpret the human instruction and generate appropriate ROS commands.

        Instruction: {instruction}

        Robot State: {json.dumps(context['robot_state'], indent=2)}
        Available Actions: {context['available_actions']}
        Environment Info: {context['environment_info']}

        Respond with a JSON array of actions to execute. Each action should have:
        - type: action type (locomotion, manipulation, etc.)
        - parameters: specific parameters for the action
        - duration: estimated duration in seconds

        Example response format:
        [
            {{
                "type": "locomotion",
                "parameters": {{"linear_x": 0.5, "angular_z": 0.0}},
                "duration": 2.0
            }},
            {{
                "type": "manipulation",
                "parameters": {{"joint_positions": [0.1, 0.2, 0.3]}},
                "duration": 1.0
            }}
        ]

        Respond with ONLY the JSON array, no other text.
        """
        return prompt

    def get_system_prompt(self):
        """Get system prompt for LLM"""
        return """
        You are an expert ROS 2 robot controller. You will receive natural language instructions and must convert them into executable ROS commands.
        Always respond with a valid JSON array of actions. Each action must have 'type', 'parameters', and 'duration' fields.
        Available action types: locomotion, manipulation, perception, communication.
        Be precise and safe in your command generation.
        """

    def parse_llm_response(self, response: str):
        """Parse LLM response into executable actions"""
        try:
            # Clean response to extract JSON
            json_start = response.find('[')
            json_end = response.rfind(']') + 1

            if json_start != -1 and json_end != 0:
                json_str = response[json_start:json_end]
                actions = json.loads(json_str)
                return actions
        except Exception as e:
            self.get_logger().error(f'Error parsing LLM response: {e}')
            # Fallback: try to extract simple commands
            return self.fallback_parse(response)

        return []

    def fallback_parse(self, response: str):
        """Fallback parsing if JSON parsing fails"""
        # Simple keyword-based fallback
        actions = []

        if 'move' in response.lower() or 'go' in response.lower():
            actions.append({
                'type': 'locomotion',
                'parameters': {'linear_x': 0.3, 'angular_z': 0.0},
                'duration': 2.0
            })

        return actions

    def get_available_actions(self):
        """Get list of available robot actions"""
        return [
            "move_forward", "move_backward", "turn_left", "turn_right",
            "grasp_object", "release_object", "pick_up", "place_down",
            "move_arm", "move_head", "speak", "listen", "stop"
        ]

    def get_environment_info(self):
        """Get current environment information"""
        # This would typically come from perception nodes
        return {
            "objects_detected": ["cup", "table", "chair"],
            "navigation_map": "available",
            "obstacles": ["chair at position [1.0, 0.5]"]
        }

    def execute_parsed_actions(self, actions: list):
        """Execute parsed actions on the robot"""
        success = True

        for action in actions:
            try:
                action_type = action.get('type', 'unknown')

                if action_type == 'locomotion':
                    self.execute_locomotion(action['parameters'])
                elif action_type == 'manipulation':
                    self.execute_manipulation(action['parameters'])
                elif action_type == 'perception':
                    self.execute_perception(action['parameters'])
                elif action_type == 'communication':
                    self.execute_communication(action['parameters'])

                # Wait for action duration
                duration = action.get('duration', 1.0)
                time.sleep(duration)

            except Exception as e:
                self.get_logger().error(f'Error executing action {action}: {e}')
                success = False

        return success

    def execute_locomotion(self, params: dict):
        """Execute locomotion command"""
        cmd_vel = Twist()
        cmd_vel.linear.x = params.get('linear_x', 0.0)
        cmd_vel.linear.y = params.get('linear_y', 0.0)
        cmd_vel.linear.z = params.get('linear_z', 0.0)
        cmd_vel.angular.x = params.get('angular_x', 0.0)
        cmd_vel.angular.y = params.get('angular_y', 0.0)
        cmd_vel.angular.z = params.get('angular_z', 0.0)

        self.cmd_vel_pub.publish(cmd_vel)

    def execute_manipulation(self, params: dict):
        """Execute manipulation command"""
        joint_state = JointState()
        joint_state.name = params.get('joint_names', [])
        joint_state.position = params.get('joint_positions', [])

        self.joint_cmd_pub.publish(joint_state)
```

### LLM Response Parsing and Validation

Ensuring LLM responses are properly formatted and safe:

```python
# LLM response parsing and validation
import json
import re
from typing import Dict, List, Any
import ast

class LLMResponseValidator:
    def __init__(self):
        self.safe_action_types = [
            'locomotion', 'manipulation', 'perception', 'communication', 'stop'
        ]

        # Define safe parameter ranges
        self.parameter_ranges = {
            'linear_x': (-1.0, 1.0),  # m/s
            'linear_y': (-1.0, 1.0),  # m/s
            'angular_z': (-1.0, 1.0), # rad/s
            'joint_position': (-3.14, 3.14),  # rad
            'duration': (0.1, 10.0)   # seconds
        }

    def validate_response(self, response: str) -> Dict[str, Any]:
        """Validate LLM response and return parsed actions"""
        try:
            # Clean and extract JSON
            cleaned_response = self.clean_response(response)
            actions = self.extract_json(cleaned_response)

            if not actions:
                # Try alternative parsing methods
                actions = self.alternative_parse(response)

            # Validate actions
            validated_actions = []
            for action in actions:
                if self.is_safe_action(action):
                    validated_actions.append(action)
                else:
                    print(f"Unsafe action filtered: {action}")

            return {
                'actions': validated_actions,
                'valid': len(validated_actions) > 0,
                'message': 'Response validated successfully' if validated_actions else 'No valid actions found'
            }

        except Exception as e:
            return {
                'actions': [],
                'valid': False,
                'message': f'Validation error: {str(e)}'
            }

    def clean_response(self, response: str) -> str:
        """Clean LLM response to extract JSON"""
        # Remove code block markers
        response = re.sub(r'```json\s*', '', response)
        response = re.sub(r'```\s*', '', response)

        # Find JSON array
        start_idx = response.find('[')
        end_idx = response.rfind(']') + 1

        if start_idx != -1 and end_idx != 0:
            return response[start_idx:end_idx]

        return response

    def extract_json(self, text: str) -> List[Dict]:
        """Extract and parse JSON from text"""
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            # Try alternative JSON parsing
            try:
                # Find JSON objects within the text
                json_pattern = r'\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}'
                matches = re.findall(json_pattern, text)

                # Try to parse each match
                for match in matches:
                    try:
                        parsed = json.loads(match)
                        if isinstance(parsed, list):
                            return parsed
                        elif isinstance(parsed, dict):
                            return [parsed]
                    except:
                        continue

            except Exception:
                pass

        return []

    def alternative_parse(self, response: str) -> List[Dict]:
        """Alternative parsing methods if JSON fails"""
        # Look for action-like patterns
        actions = []

        # Simple pattern matching for common actions
        if 'move forward' in response.lower():
            actions.append({
                'type': 'locomotion',
                'parameters': {'linear_x': 0.3, 'angular_z': 0.0},
                'duration': 2.0
            })

        if 'turn left' in response.lower():
            actions.append({
                'type': 'locomotion',
                'parameters': {'linear_x': 0.0, 'angular_z': 0.5},
                'duration': 1.0
            })

        if 'stop' in response.lower():
            actions.append({
                'type': 'locomotion',
                'parameters': {'linear_x': 0.0, 'angular_z': 0.0},
                'duration': 0.1
            })

        return actions

    def is_safe_action(self, action: Dict) -> bool:
        """Check if action is safe to execute"""
        if not isinstance(action, dict):
            return False

        # Check action type
        action_type = action.get('type')
        if action_type not in self.safe_action_types:
            return False

        # Check parameters
        params = action.get('parameters', {})
        for param_name, param_value in params.items():
            if param_name in self.parameter_ranges:
                min_val, max_val = self.parameter_ranges[param_name]

                if isinstance(param_value, (list, tuple)):
                    # Check all values in list
                    for val in param_value:
                        if not (min_val <= val <= max_val):
                            return False
                else:
                    # Check single value
                    if not (min_val <= param_value <= max_val):
                        return False

        # Check duration
        duration = action.get('duration', 1.0)
        if not (0.1 <= duration <= 30.0):  # Reasonable duration limits
            return False

        return True
```

## Action Planning and Execution

### LLM-Guided Action Planning

Using LLMs for high-level action planning and decomposition:

```python
# LLM-guided action planning
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import PoseStamped
from nav_msgs.msg import Path
from action_msgs.msg import GoalStatus
from rclpy.action import ActionServer
import json

class LLMActionPlanner(Node):
    def __init__(self):
        super().__init__('llm_action_planner')

        # Publishers
        self.goal_pub = self.create_publisher(PoseStamped, '/goal_pose', 10)
        self.path_pub = self.create_publisher(Path, '/planned_path', 10)

        # Action server
        self.action_server = ActionServer(
            self,
            PlanAndExecute,  # Custom action type
            'llm_plan_and_execute',
            self.execute_plan
        )

        # LLM client
        self.llm_client = self.initialize_llm_client()

        # Robot capabilities
        self.robot_capabilities = {
            'locomotion': True,
            'manipulation': True,
            'navigation': True,
            'perception': True,
            'communication': True
        }

    def initialize_llm_client(self):
        """Initialize LLM client"""
        try:
            from openai import OpenAI
            return OpenAI()
        except ImportError:
            self.get_logger().error('OpenAI library not installed')
            return None

    def execute_plan(self, goal_handle):
        """Execute high-level plan from LLM"""
        self.get_logger().info(f'Planning for: {goal_handle.request.high_level_goal}')

        feedback_msg = PlanAndExecute.Feedback()
        result_msg = PlanAndExecute.Result()

        try:
            # Plan using LLM
            plan = self.generate_plan(goal_handle.request.high_level_goal)

            # Execute plan step by step
            success = self.execute_plan_steps(plan, feedback_msg, goal_handle)

            if success:
                result_msg.success = True
                result_msg.message = "Plan executed successfully"
                goal_handle.succeed()
            else:
                result_msg.success = False
                result_msg.message = "Plan execution failed"
                goal_handle.abort()

        except Exception as e:
            self.get_logger().error(f'Plan execution error: {e}')
            result_msg.success = False
            result_msg.message = f"Planning error: {str(e)}"
            goal_handle.abort()

        return result_msg

    def generate_plan(self, high_level_goal: str):
        """Generate detailed plan using LLM"""
        if not self.llm_client:
            raise Exception("LLM client not available")

        # Build context for planning
        context = self.build_planning_context(high_level_goal)

        # Create planning prompt
        prompt = f"""
        You are a robot task planner. Decompose the high-level goal into a sequence of executable steps.

        High-level goal: {high_level_goal}

        Robot capabilities: {json.dumps(self.robot_capabilities, indent=2)}
        Current state: {json.dumps(context['current_state'], indent=2)}

        Provide a detailed plan as a JSON array of steps. Each step should include:
        - action: the specific action to take
        - parameters: parameters for the action
        - preconditions: what must be true before this step
        - expected_outcome: what should happen after this step
        - safety_check: any safety considerations

        Example format:
        [
            {{
                "step": 1,
                "action": "navigate_to",
                "parameters": {{"target_location": "kitchen_table"}},
                "preconditions": ["robot_is_idle", "path_is_clear"],
                "expected_outcome": "robot_is_at_kitchen_table",
                "safety_check": "check_for_obstacles"
            }},
            {{
                "step": 2,
                "action": "detect_object",
                "parameters": {{"object_type": "cup"}},
                "preconditions": ["robot_is_at_kitchen_table"],
                "expected_outcome": "cup_location_known",
                "safety_check": "none"
            }}
        ]

        Respond with ONLY the JSON array.
        """

        try:
            response = self.llm_client.chat.completions.create(
                model="gpt-4-turbo",
                messages=[
                    {"role": "system", "content": self.get_planning_system_prompt()},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.1,
                max_tokens=1000
            )

            plan = self.parse_plan_response(response.choices[0].message.content)
            return plan

        except Exception as e:
            self.get_logger().error(f'Plan generation error: {e}')
            return []

    def build_planning_context(self, goal: str):
        """Build context for planning"""
        return {
            'current_state': {
                'robot_position': [0.0, 0.0, 0.0],
                'robot_orientation': 0.0,
                'battery_level': 0.8,
                'gripper_status': 'open'
            },
            'environment': {
                'known_locations': ['kitchen', 'living_room', 'bedroom'],
                'object_map': {'cup': [1.0, 1.0, 0.0], 'book': [2.0, 0.0, 0.0]}
            },
            'time_constraints': 'none',
            'safety_constraints': ['avoid_collisions', 'maintain_battery_above_20%']
        }

    def get_planning_system_prompt(self):
        """Get system prompt for planning"""
        return """
        You are an expert robot task planner. Generate detailed, executable plans that consider robot capabilities, safety, and environmental constraints.
        Each plan step should be specific, achievable, and include safety checks.
        Prioritize safety and feasibility over efficiency.
        """

    def parse_plan_response(self, response: str):
        """Parse LLM plan response"""
        try:
            # Extract JSON from response
            json_start = response.find('[')
            json_end = response.rfind(']') + 1

            if json_start != -1 and json_end != 0:
                json_str = response[json_start:json_end]
                plan = json.loads(json_str)
                return plan
        except Exception as e:
            self.get_logger().error(f'Error parsing plan: {e}')

        return []

    def execute_plan_steps(self, plan: list, feedback_msg, goal_handle):
        """Execute plan steps sequentially"""
        for i, step in enumerate(plan):
            self.get_logger().info(f'Executing step {i+1}: {step["action"]}')

            # Check preconditions
            if not self.check_preconditions(step):
                self.get_logger().error(f'Preconditions not met for step {i+1}')
                return False

            # Execute action
            success = self.execute_step_action(step)
            if not success:
                self.get_logger().error(f'Action failed at step {i+1}')
                return False

            # Check expected outcome
            if not self.verify_outcome(step):
                self.get_logger().warn(f'Expected outcome not achieved at step {i+1}')

            # Update feedback
            feedback_msg.current_step = i + 1
            feedback_msg.total_steps = len(plan)
            feedback_msg.current_action = step['action']
            goal_handle.publish_feedback(feedback_msg)

        return True

    def check_preconditions(self, step: dict) -> bool:
        """Check if preconditions are met for a step"""
        preconditions = step.get('preconditions', [])

        for precondition in preconditions:
            if not self.evaluate_precondition(precondition):
                return False

        return True

    def evaluate_precondition(self, precondition: str) -> bool:
        """Evaluate a specific precondition"""
        # This would check actual robot state
        # For now, return True for all preconditions
        return True

    def execute_step_action(self, step: dict) -> bool:
        """Execute a specific action step"""
        action = step['action']
        params = step['parameters']

        # Route to appropriate action executor
        if action == 'navigate_to':
            return self.execute_navigation(params)
        elif action == 'detect_object':
            return self.execute_detection(params)
        elif action == 'grasp_object':
            return self.execute_grasp(params)
        elif action == 'place_object':
            return self.execute_placement(params)
        else:
            self.get_logger().warn(f'Unknown action: {action}')
            return False

    def verify_outcome(self, step: dict) -> bool:
        """Verify that expected outcome was achieved"""
        expected = step.get('expected_outcome', '')
        # This would check actual robot state
        # For now, return True
        return True

    def execute_navigation(self, params: dict) -> bool:
        """Execute navigation action"""
        # Publish navigation goal
        goal_pose = PoseStamped()
        goal_pose.header.stamp = self.get_clock().now().to_msg()
        goal_pose.header.frame_id = 'map'

        # This would be populated based on params
        goal_pose.pose.position.x = params.get('x', 0.0)
        goal_pose.pose.position.y = params.get('y', 0.0)
        goal_pose.pose.orientation.w = 1.0

        self.goal_pub.publish(goal_pose)
        return True

    def execute_detection(self, params: dict) -> bool:
        """Execute object detection"""
        # This would trigger perception pipeline
        return True

    def execute_grasp(self, params: dict) -> bool:
        """Execute grasping action"""
        # This would send commands to manipulator
        return True

    def execute_placement(self, params: dict) -> bool:
        """Execute placement action"""
        # This would send commands to manipulator
        return True
```

### Safety and Validation Layer

Implementing safety checks for LLM-generated actions:

```python
# Safety and validation layer for LLM actions
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Twist
from sensor_msgs.msg import LaserScan
from builtin_interfaces.msg import Duration
import time

class SafetyValidationLayer(Node):
    def __init__(self):
        super().__init__('safety_validation_layer')

        # Publishers for safe commands
        self.safe_cmd_pub = self.create_publisher(Twist, '/safe_cmd_vel', 10)

        # Subscribers for safety monitoring
        self.scan_sub = self.create_subscription(
            LaserScan, '/scan', self.scan_callback, 10
        )

        # Safety state
        self.obstacle_distances = []
        self.last_command_time = time.time()
        self.safety_enabled = True

        # Safety parameters
        self.min_obstacle_distance = 0.5  # meters
        self.max_linear_speed = 0.5       # m/s
        self.max_angular_speed = 0.5      # rad/s

    def scan_callback(self, msg: LaserScan):
        """Update obstacle information from laser scan"""
        self.obstacle_distances = msg.ranges

    def validate_and_execute(self, command: Twist) -> bool:
        """Validate command and execute if safe"""
        if not self.safety_enabled:
            self.safe_cmd_pub.publish(command)
            return True

        # Check for obstacles
        if self.is_obstacle_ahead():
            # Reduce speed or stop
            safe_command = self.adjust_for_obstacles(command)
        else:
            # Check speed limits
            safe_command = self.limit_speed(command)

        # Check for collisions
        if self.would_collide(safe_command):
            self.get_logger().warn('Collision would occur, stopping')
            safe_command = Twist()  # Stop command

        # Execute safe command
        self.safe_cmd_pub.publish(safe_command)
        self.last_command_time = time.time()

        return True

    def is_obstacle_ahead(self) -> bool:
        """Check if there are obstacles in front of robot"""
        if not self.obstacle_distances:
            return False

        # Check front-facing range (e.g., 30 degrees in front)
        front_ranges = self.obstacle_distances[330:] + self.obstacle_distances[:30]
        min_distance = min([r for r in front_ranges if 0 < r < float('inf')], default=float('inf'))

        return min_distance < self.min_obstacle_distance

    def adjust_for_obstacles(self, command: Twist) -> Twist:
        """Adjust command based on obstacle proximity"""
        if not self.obstacle_distances:
            return command

        # Find minimum distance in front
        front_ranges = self.obstacle_distances[330:] + self.obstacle_distances[:30]
        min_distance = min([r for r in front_ranges if 0 < r < float('inf')], default=float('inf'))

        # Scale command based on distance
        safe_command = Twist()
        if min_distance < self.min_obstacle_distance:
            # Stop if too close
            safe_command.linear.x = 0.0
            safe_command.angular.z = command.angular.z * 0.5  # Allow turning
        else:
            # Scale based on safety margin
            safety_factor = min(1.0, (min_distance - 0.2) / self.min_obstacle_distance)
            safe_command.linear.x = command.linear.x * safety_factor
            safe_command.angular.z = command.angular.z

        return safe_command

    def limit_speed(self, command: Twist) -> Twist:
        """Limit command speed to safe values"""
        safe_command = Twist()
        safe_command.linear.x = max(-self.max_linear_speed,
                                   min(self.max_linear_speed, command.linear.x))
        safe_command.linear.y = max(-self.max_linear_speed,
                                   min(self.max_linear_speed, command.linear.y))
        safe_command.angular.z = max(-self.max_angular_speed,
                                    min(self.max_angular_speed, command.angular.z))

        return safe_command

    def would_collide(self, command: Twist) -> bool:
        """Predict if command would cause collision"""
        # This would implement collision prediction
        # For now, return False
        return False

    def emergency_stop(self):
        """Emergency stop all robot motion"""
        stop_cmd = Twist()
        self.safe_cmd_pub.publish(stop_cmd)
        self.get_logger().warn('Emergency stop activated')

    def enable_safety(self):
        """Enable safety validation"""
        self.safety_enabled = True
        self.get_logger().info('Safety validation enabled')

    def disable_safety(self):
        """Disable safety validation (for debugging)"""
        self.safety_enabled = False
        self.get_logger().warn('Safety validation disabled - use with caution')
```

## Advanced LLM Integration Patterns

### Context-Aware LLM Interaction

Maintaining context for continuous interaction:

```python
# Context-aware LLM interaction
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from sensor_msgs.msg import JointState, Image
from geometry_msgs.msg import PoseStamped
from typing import Dict, List
import time
import json

class ContextAwareLLMInterface(Node):
    def __init__(self):
        super().__init__('context_aware_llm')

        # Subscribers for context information
        self.joint_state_sub = self.create_subscription(
            JointState, '/joint_states', self.joint_state_callback, 10
        )
        self.pose_sub = self.create_subscription(
            PoseStamped, '/robot_pose', self.pose_callback, 10
        )

        # Publishers
        self.response_pub = self.create_publisher(String, '/llm_response', 10)

        # LLM client
        self.llm_client = self.initialize_llm_client()

        # Context management
        self.context_history = []
        self.max_context_length = 10  # Keep last 10 interactions
        self.last_interaction_time = time.time()

        # Robot state tracking
        self.current_state = {
            'joints': {},
            'pose': None,
            'battery': 1.0,
            'gripper': 'open'
        }

    def initialize_llm_client(self):
        """Initialize LLM client"""
        try:
            from openai import OpenAI
            return OpenAI()
        except ImportError:
            return None

    def joint_state_callback(self, msg: JointState):
        """Update joint state in context"""
        for i, name in enumerate(msg.name):
            if i < len(msg.position):
                self.current_state['joints'][name] = {
                    'position': msg.position[i],
                    'velocity': msg.velocity[i] if i < len(msg.velocity) else 0.0,
                    'effort': msg.effort[i] if i < len(msg.effort) else 0.0
                }

    def pose_callback(self, msg: PoseStamped):
        """Update pose in context"""
        self.current_state['pose'] = {
            'x': msg.pose.position.x,
            'y': msg.pose.position.y,
            'z': msg.pose.position.z,
            'orientation': {
                'x': msg.pose.orientation.x,
                'y': msg.pose.orientation.y,
                'z': msg.pose.orientation.z,
                'w': msg.pose.orientation.w
            }
        }

    def process_query_with_context(self, query: str) -> str:
        """Process query with full context history"""
        # Build comprehensive context
        context = self.build_full_context(query)

        # Create LLM prompt with context
        prompt = self.create_contextual_prompt(query, context)

        try:
            response = self.llm_client.chat.completions.create(
                model="gpt-4-turbo",
                messages=[
                    {"role": "system", "content": self.get_contextual_system_prompt()},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=500
            )

            # Update context history
            self.update_context_history(query, response.choices[0].message.content)

            return response.choices[0].message.content

        except Exception as e:
            self.get_logger().error(f'Contextual LLM error: {e}')
            return f"Error processing query: {str(e)}"

    def build_full_context(self, current_query: str) -> Dict:
        """Build full context including history and state"""
        context = {
            'current_query': current_query,
            'current_state': self.current_state,
            'interaction_history': self.context_history[-5:],  # Last 5 interactions
            'robot_capabilities': self.get_robot_capabilities(),
            'environment_state': self.get_environment_state(),
            'time_info': {
                'current_time': time.time(),
                'session_duration': time.time() - self.last_interaction_time,
                'interaction_count': len(self.context_history)
            }
        }
        return context

    def create_contextual_prompt(self, query: str, context: Dict) -> str:
        """Create contextual prompt for LLM"""
        prompt = f"""
        You are a robot assistant with full context awareness. Consider the following information:

        Current Query: {query}

        Current Robot State:
        {json.dumps(context['current_state'], indent=2)}

        Recent Interaction History:
        {json.dumps(context['interaction_history'], indent=2)}

        Robot Capabilities:
        {json.dumps(context['robot_capabilities'], indent=2)}

        Environment State:
        {json.dumps(context['environment_state'], indent=2)}

        Time Information:
        {json.dumps(context['time_info'], indent=2)}

        Provide a helpful and contextually appropriate response. If the query involves robot action,
        consider the current state and previous interactions to provide the most relevant response.

        If you need to execute robot actions, format your response as a JSON command structure.
        Otherwise, provide a natural language response.
        """
        return prompt

    def get_contextual_system_prompt(self):
        """Get system prompt for contextual interaction"""
        return """
        You are an intelligent robot assistant with full context awareness.
        Always consider the robot's current state, previous interactions, and environment
        when responding to queries. Provide helpful, safe, and contextually appropriate responses.
        When asked to perform actions, consider feasibility based on current state and capabilities.
        """

    def update_context_history(self, query: str, response: str):
        """Update context history with new interaction"""
        interaction = {
            'timestamp': time.time(),
            'query': query,
            'response': response,
            'robot_state': self.current_state.copy()
        }

        self.context_history.append(interaction)

        # Keep only recent interactions
        if len(self.context_history) > self.max_context_length:
            self.context_history = self.context_history[-self.max_context_length:]

        self.last_interaction_time = time.time()

    def get_robot_capabilities(self) -> Dict:
        """Get current robot capabilities"""
        return {
            'locomotion': True,
            'manipulation': True,
            'navigation': True,
            'perception': True,
            'communication': True,
            'battery_level': self.current_state.get('battery', 1.0)
        }

    def get_environment_state(self) -> Dict:
        """Get current environment state"""
        return {
            'known_locations': ['kitchen', 'living_room', 'bedroom', 'office'],
            'object_memory': ['cup', 'book', 'phone', 'keys'],
            'navigation_map': 'loaded',
            'last_known_obstacles': []
        }

    def handle_follow_up_query(self, query: str) -> str:
        """Handle follow-up queries that reference previous interactions"""
        # Check if query refers to previous context
        if any(word in query.lower() for word in ['that', 'it', 'the', 'same', 'again']):
            # Include more context for follow-up
            context = self.build_full_context(query)
            # Add reference to recent interactions
            recent_interactions = self.context_history[-3:]
            context['recent_interactions'] = recent_interactions

            prompt = self.create_contextual_prompt(query, context)
            # Process with enhanced context
            return self.process_with_enhanced_context(prompt)

        return self.process_query_with_context(query)

    def process_with_enhanced_context(self, prompt: str) -> str:
        """Process query with enhanced context for follow-ups"""
        try:
            response = self.llm_client.chat.completions.create(
                model="gpt-4-turbo",
                messages=[
                    {"role": "system", "content": self.get_contextual_system_prompt()},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2,
                max_tokens=600
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"Error processing enhanced context: {str(e)}"
```

### Multi-Agent LLM Coordination

Coordinating multiple LLMs for complex tasks:

```python
# Multi-agent LLM coordination for complex tasks
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Twist
from sensor_msgs.msg import JointState
from typing import Dict, List, Any
import asyncio
import json

class MultiAgentLLMCoordinator(Node):
    def __init__(self):
        super().__init__('multi_agent_llm_coordinator')

        # Publishers
        self.cmd_vel_pub = self.create_publisher(Twist, '/cmd_vel', 10)
        self.joint_cmd_pub = self.create_publisher(JointState, '/joint_commands', 10)

        # Agent definitions
        self.agents = {
            'planning_agent': PlanningAgent(self),
            'navigation_agent': NavigationAgent(self),
            'manipulation_agent': ManipulationAgent(self),
            'perception_agent': PerceptionAgent(self),
            'safety_agent': SafetyAgent(self)
        }

        # Task coordination
        self.task_queue = []
        self.active_tasks = {}
        self.agent_responses = {}

    def coordinate_complex_task(self, high_level_task: str) -> bool:
        """Coordinate multiple agents to complete complex task"""
        self.get_logger().info(f'Coordinating complex task: {high_level_task}')

        # Decompose task among agents
        task_decomposition = self.decompose_task(high_level_task)

        # Execute coordinated task
        success = self.execute_coordinated_task(task_decomposition)

        return success

    def decompose_task(self, task: str) -> Dict:
        """Decompose high-level task into agent-specific subtasks"""
        # This could use an LLM to decompose the task
        decomposition = {
            'planning': f'Plan the sequence of actions for: {task}',
            'navigation': f'Handle navigation requirements for: {task}',
            'manipulation': f'Handle manipulation requirements for: {task}',
            'perception': f'Handle perception requirements for: {task}',
            'safety': f'Ensure safety for: {task}'
        }
        return decomposition

    async def execute_coordinated_task(self, task_decomposition: Dict) -> bool:
        """Execute coordinated task using multiple agents"""
        # Create tasks for each agent
        agent_tasks = []
        for agent_name, subtask in task_decomposition.items():
            if agent_name in self.agents:
                agent_task = asyncio.create_task(
                    self.execute_agent_task(agent_name, subtask)
                )
                agent_tasks.append(agent_task)

        # Wait for all agents to complete
        results = await asyncio.gather(*agent_tasks, return_exceptions=True)

        # Check if all tasks completed successfully
        success = all(isinstance(result, dict) and result.get('success', False)
                     for result in results if not isinstance(result, Exception))

        return success

    async def execute_agent_task(self, agent_name: str, subtask: str) -> Dict:
        """Execute task for specific agent"""
        try:
            agent = self.agents[agent_name]
            result = await agent.process_task(subtask)
            return result
        except Exception as e:
            self.get_logger().error(f'Agent {agent_name} error: {e}')
            return {'success': False, 'error': str(e)}

class BaseAgent:
    """Base class for LLM agents"""
    def __init__(self, node: Node):
        self.node = node
        self.llm_client = node.llm_client

    async def process_task(self, task: str) -> Dict:
        """Process task and return result"""
        raise NotImplementedError

class PlanningAgent(BaseAgent):
    """Agent responsible for high-level planning"""
    async def process_task(self, task: str) -> Dict:
        """Process planning task"""
        prompt = f"""
        You are a robot task planner. Create a detailed plan for: {task}

        Consider:
        - Robot capabilities
        - Environmental constraints
        - Safety requirements
        - Optimal sequence of actions

        Return a JSON plan with steps, dependencies, and success criteria.
        """

        try:
            response = self.llm_client.chat.completions.create(
                model="gpt-4-turbo",
                messages=[
                    {"role": "system", "content": "You are an expert robot task planner."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.1,
                max_tokens=800
            )

            plan = self.parse_plan_response(response.choices[0].message.content)
            return {'success': True, 'plan': plan, 'agent': 'planning'}

        except Exception as e:
            return {'success': False, 'error': str(e), 'agent': 'planning'}

    def parse_plan_response(self, response: str):
        """Parse planning response"""
        try:
            json_start = response.find('[')
            json_end = response.rfind(']') + 1
            if json_start != -1 and json_end != 0:
                json_str = response[json_start:json_end]
                return json.loads(json_str)
        except:
            pass
        return []

class NavigationAgent(BaseAgent):
    """Agent responsible for navigation tasks"""
    async def process_task(self, task: str) -> Dict:
        """Process navigation task"""
        # Navigation-specific processing
        return {'success': True, 'agent': 'navigation', 'actions': ['navigate_to_target']}

class ManipulationAgent(BaseAgent):
    """Agent responsible for manipulation tasks"""
    async def process_task(self, task: str) -> Dict:
        """Process manipulation task"""
        # Manipulation-specific processing
        return {'success': True, 'agent': 'manipulation', 'actions': ['grasp_object']}

class PerceptionAgent(BaseAgent):
    """Agent responsible for perception tasks"""
    async def process_task(self, task: str) -> Dict:
        """Process perception task"""
        # Perception-specific processing
        return {'success': True, 'agent': 'perception', 'actions': ['detect_objects']}

class SafetyAgent(BaseAgent):
    """Agent responsible for safety monitoring"""
    async def process_task(self, task: str) -> Dict:
        """Process safety task"""
        # Safety-specific processing
        return {'success': True, 'agent': 'safety', 'checks': ['collision_avoidance', 'emergency_stop']}
```

## Integration with ROS 2 Ecosystem

### ROS 2 Action Server Integration

Creating ROS 2 action servers for LLM commands:

```python
# ROS 2 action server for LLM commands
import rclpy
from rclpy.action import ActionServer, GoalResponse, CancelResponse
from rclpy.node import Node
from rclpy.executors import MultiThreadedExecutor
from rclpy.callback_groups import ReentrantCallbackGroup
import threading
import asyncio
from concurrent.futures import ThreadPoolExecutor

class LLMCommandActionServer(Node):
    def __init__(self):
        super().__init__('llm_command_action_server')

        # Create action server with reentrant callback group for async support
        self.action_server = ActionServer(
            self,
            LLMCommand,
            'llm_command',
            self.execute_callback,
            goal_callback=self.goal_callback,
            cancel_callback=self.cancel_callback,
            callback_group=ReentrantCallbackGroup()
        )

        # LLM client and tools
        self.llm_client = self.initialize_llm_client()
        self.tool_executor = ToolExecutor(self)

        # Async execution
        self.executor = ThreadPoolExecutor(max_workers=4)
        self.loop = asyncio.new_event_loop()

    def initialize_llm_client(self):
        """Initialize LLM client"""
        try:
            from openai import OpenAI
            return OpenAI()
        except ImportError:
            return None

    def goal_callback(self, goal_request):
        """Accept or reject goal"""
        self.get_logger().info(f'Received LLM command: {goal_request.instruction}')
        return GoalResponse.ACCEPT

    def cancel_callback(self, goal_handle):
        """Accept or reject cancel request"""
        self.get_logger().info('Received cancel request')
        return CancelResponse.ACCEPT

    async def execute_callback(self, goal_handle):
        """Execute LLM command with async support"""
        self.get_logger().info('Executing LLM command')

        feedback_msg = LLMCommand.Feedback()
        result_msg = LLMCommand.Result()

        try:
            # Process with LLM and tools
            execution_result = await self.process_with_llm_and_tools(
                goal_handle.request.instruction
            )

            if execution_result['success']:
                result_msg.success = True
                result_msg.message = execution_result.get('message', 'Command executed successfully')
                goal_handle.succeed()
            else:
                result_msg.success = False
                result_msg.message = execution_result.get('error', 'Command execution failed')
                goal_handle.abort()

        except Exception as e:
            self.get_logger().error(f'LLM command execution error: {e}')
            result_msg.success = False
            result_msg.message = f'Execution error: {str(e)}'
            goal_handle.abort()

        return result_msg

    async def process_with_llm_and_tools(self, instruction: str):
        """Process instruction using LLM with tool calling capability"""
        if not self.llm_client:
            return {'success': False, 'error': 'LLM client not initialized'}

        # Define available tools
        tools = [
            {
                "type": "function",
                "function": {
                    "name": "get_robot_state",
                    "description": "Get current robot state including position, joint angles, and battery level",
                    "parameters": {
                        "type": "object",
                        "properties": {}
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "move_to_location",
                    "description": "Move robot to specified location",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "x": {"type": "number", "description": "X coordinate"},
                            "y": {"type": "number", "description": "Y coordinate"},
                            "theta": {"type": "number", "description": "Orientation in radians"}
                        },
                        "required": ["x", "y"]
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "grasp_object",
                    "description": "Grasp an object at the current location",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "object_type": {"type": "string", "description": "Type of object to grasp"}
                        },
                        "required": ["object_type"]
                    }
                }
            }
        ]

        try:
            response = self.llm_client.chat.completions.create(
                model="gpt-4-turbo",
                messages=[{"role": "user", "content": instruction}],
                tools=tools,
                tool_choice="auto",
                max_tokens=500
            )

            # Process tool calls
            response_message = response.choices[0].message
            tool_calls = response_message.tool_calls

            if tool_calls:
                # Execute tool calls
                for tool_call in tool_calls:
                    function_name = tool_call.function.name
                    function_args = json.loads(tool_call.function.arguments)

                    # Execute the tool
                    result = await self.tool_executor.execute_tool(function_name, function_args)

                    # In a real implementation, you might need to make a second call
                    # to the LLM with tool results

            return {'success': True, 'message': 'Tools executed successfully'}

        except Exception as e:
            return {'success': False, 'error': str(e)}

class ToolExecutor:
    """Execute ROS 2 tools called by LLM"""
    def __init__(self, node: Node):
        self.node = node

        # Create ROS 2 clients for various services
        self.get_logger().info('Tool executor initialized')

    async def execute_tool(self, tool_name: str, arguments: Dict):
        """Execute a specific tool with given arguments"""
        if tool_name == "get_robot_state":
            return await self.get_robot_state()
        elif tool_name == "move_to_location":
            return await self.move_to_location(arguments)
        elif tool_name == "grasp_object":
            return await self.grasp_object(arguments)
        else:
            raise ValueError(f"Unknown tool: {tool_name}")

    async def get_robot_state(self):
        """Get current robot state"""
        # This would call appropriate ROS 2 services/subscribers
        return {
            "position": {"x": 0.0, "y": 0.0, "theta": 0.0},
            "joints": {"arm_joint": 0.0, "gripper_joint": 0.0},
            "battery_level": 0.8
        }

    async def move_to_location(self, args: Dict):
        """Move robot to specified location"""
        x = args.get('x', 0.0)
        y = args.get('y', 0.0)
        theta = args.get('theta', 0.0)

        # Publish navigation goal
        goal_pose = PoseStamped()
        goal_pose.header.stamp = self.node.get_clock().now().to_msg()
        goal_pose.header.frame_id = 'map'
        goal_pose.pose.position.x = x
        goal_pose.pose.position.y = y
        goal_pose.pose.orientation.z = math.sin(theta / 2)
        goal_pose.pose.orientation.w = math.cos(theta / 2)

        # This would use navigation action client
        return {"status": "navigation_started", "target": {"x": x, "y": y}}

    async def grasp_object(self, args: Dict):
        """Grasp an object"""
        object_type = args.get('object_type', 'unknown')

        # This would send commands to manipulator
        return {"status": "grasping", "object": object_type}
```

## Learning Outcomes for Instructors

### Module Learning Outcomes
By the end of this section, students will be able to:
- Integrate Large Language Models with ROS 2 systems
- Design safe and validated LLM-to-robot action pipelines
- Implement context-aware LLM interaction for robotics
- Coordinate multiple LLM agents for complex tasks

### Assessment Guidelines
- **Knowledge Assessment**: Students explain LLM-ROS integration architecture
- **Application Assessment**: Students implement LLM command processing for a robot
- **Integration Assessment**: Students create safe LLM-to-action systems with validation

### Curriculum Planning Resources
- **Prerequisites**: Understanding of LLMs, ROS 2 actions, and safety concepts
- **Duration**: 5-6 hours for complete understanding
- **Instructor Notes**: Ensure access to LLM APIs and safety-compliant robots

## Summary

**Topic**: LLM to ROS Actions
**Key Concepts**: LLM Integration, Action Planning, Safety Validation, Context Awareness
**Technical Elements**: API Integration, Response Parsing, Tool Calling, Action Servers
**Integration Patterns**: Multi-Agent Coordination, Context Management, Safety Layers
**Learning Objectives**: Integrate LLMs, Design Pipelines, Implement Safety, Coordinate Agents
**Target Audience**: Students learning AI-robotics integration
**Assessment Methods**: Knowledge, Application, and Integration assessments
**Duration**: 5-6 hours