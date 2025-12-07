"""
Genetic Algorithm-based Timetable Scheduler
AI-driven optimization for conflict-free scheduling with soft constraints
"""
import random
from typing import List, Dict, Tuple
from deap import base, creator, tools, algorithms
from models import Department, Section, Faculty, Room, Course, ScheduledClass, Timetable
import copy


# Time slots configuration
DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"]
TIME_SLOTS = [
    "08:00-09:30",
    "09:30-11:00",
    "11:00-12:30",
    "12:30-14:00",
    "14:00-15:30",
    "15:30-17:00"
]


class TimetableScheduler:
    def __init__(
        self,
        departments: List[Department],
        sections: List[Section],
        faculty: List[Faculty],
        rooms: List[Room],
        courses: List[Course]
    ):
        self.departments = {d.id: d for d in departments}
        self.sections = {s.id: s for s in sections}
        self.faculty = {f.id: f for f in faculty}
        self.rooms = {r.id: r for r in rooms}
        self.courses = {c.id: c for c in courses}
        
        # Pre-compute all possible assignments
        self.all_assignments = self._generate_all_possible_assignments()
        
        # Setup DEAP genetic algorithm
        self._setup_ga()
    
    def _generate_all_possible_assignments(self) -> List[Dict]:
        """Generate all possible course-section-faculty-room-timeslot combinations"""
        assignments = []
        
        for course in self.courses.values():
            for section_id in course.sections:
                if section_id not in self.sections:
                    continue
                    
                section = self.sections[section_id]
                
                for faculty_id in course.faculty_ids:
                    if faculty_id not in self.faculty:
                        continue
                    
                    for room in self.rooms.values():
                        # Check room capacity
                        if room.capacity < section.num_students:
                            continue
                        
                        # Match course type with room type
                        if course.course_type == "Lab" and room.room_type != "Lab":
                            continue
                        
                        for day in DAYS:
                            for time in TIME_SLOTS:
                                assignments.append({
                                    'course_id': course.id,
                                    'section_id': section_id,
                                    'faculty_id': faculty_id,
                                    'room_id': room.id,
                                    'day': day,
                                    'time': time
                                })
        
        return assignments
    
    def _setup_ga(self):
        """Setup DEAP genetic algorithm components"""
        # Create fitness and individual classes
        if hasattr(creator, "FitnessMax"):
            del creator.FitnessMax
        if hasattr(creator, "Individual"):
            del creator.Individual
            
        creator.create("FitnessMax", base.Fitness, weights=(1.0,))
        creator.create("Individual", list, fitness=creator.FitnessMax)
        
        self.toolbox = base.Toolbox()
        
        # Register genetic operators
        self.toolbox.register("individual", self._create_individual)
        self.toolbox.register("population", tools.initRepeat, list, self.toolbox.individual)
        self.toolbox.register("evaluate", self._evaluate_fitness)
        self.toolbox.register("mate", self._crossover)
        self.toolbox.register("mutate", self._mutate)
        self.toolbox.register("select", tools.selTournament, tournsize=3)
    
    def _create_individual(self) -> creator.Individual:
        """Create a random timetable individual"""
        individual = []
        used_course_sections = set()
        
        for course in self.courses.values():
            for section_id in course.sections:
                if section_id not in self.sections:
                    continue
                
                # Each course-section pair needs to be scheduled
                # Theory courses: 2 classes per week (1.5 hours each for 3 credit hours)
                # Lab courses: 1 class per week (3 hours)
                
                num_classes = 2 if course.course_type == "Theory" else 1
                
                for _ in range(num_classes):
                    # Randomly select a valid assignment
                    valid_assignments = [
                        a for a in self.all_assignments
                        if a['course_id'] == course.id and a['section_id'] == section_id
                    ]
                    
                    if valid_assignments:
                        assignment = random.choice(valid_assignments)
                        individual.append(assignment.copy())
        
        return creator.Individual(individual)
    
    def _evaluate_fitness(self, individual: List[Dict]) -> Tuple[float]:
        """
        Fitness function that evaluates the quality of a timetable
        Higher score is better
        """
        score = 1000.0  # Start with perfect score
        
        # Hard constraints (heavily penalized)
        conflicts = self._count_conflicts(individual)
        score -= conflicts * 100  # Each conflict reduces score by 100
        
        # Soft constraints (moderately penalized)
        score -= self._calculate_gap_penalty(individual) * 10
        score += self._calculate_preference_bonus(individual) * 5
        score -= self._calculate_room_utilization_penalty(individual) * 2
        
        return (max(score, 0),)  # Ensure non-negative
    
    def _count_conflicts(self, individual: List[Dict]) -> int:
        """Count hard constraint violations"""
        conflicts = 0
        
        for i, assign1 in enumerate(individual):
            for assign2 in individual[i+1:]:
                if assign1['day'] == assign2['day'] and assign1['time'] == assign2['time']:
                    # Same section conflict
                    if assign1['section_id'] == assign2['section_id']:
                        conflicts += 1
                    
                    # Same faculty conflict
                    if assign1['faculty_id'] == assign2['faculty_id']:
                        conflicts += 1
                    
                    # Same room conflict
                    if assign1['room_id'] == assign2['room_id']:
                        conflicts += 1
        
        return conflicts
    
    def _calculate_gap_penalty(self, individual: List[Dict]) -> float:
        """Calculate penalty for gaps in schedule"""
        penalty = 0.0
        
        # Group by section and day
        section_day_classes = {}
        for assign in individual:
            key = (assign['section_id'], assign['day'])
            if key not in section_day_classes:
                section_day_classes[key] = []
            section_day_classes[key].append(TIME_SLOTS.index(assign['time']))
        
        # Count gaps (empty time slots between classes)
        for classes in section_day_classes.values():
            if len(classes) > 1:
                classes_sorted = sorted(classes)
                for i in range(len(classes_sorted) - 1):
                    gap = classes_sorted[i+1] - classes_sorted[i] - 1
                    penalty += gap
        
        return penalty
    
    def _calculate_preference_bonus(self, individual: List[Dict]) -> float:
        """Calculate bonus for matching faculty preferences"""
        bonus = 0.0
        
        for assign in individual:
            faculty = self.faculty[assign['faculty_id']]
            
            # Check day preference
            if faculty.preferred_days and assign['day'] in faculty.preferred_days:
                bonus += 1
            
            # Check time preference
            if faculty.preferred_times and assign['time'] in faculty.preferred_times:
                bonus += 1
        
        return bonus
    
    def _calculate_room_utilization_penalty(self, individual: List[Dict]) -> float:
        """Penalty for inefficient room usage"""
        penalty = 0.0
        
        for assign in individual:
            room = self.rooms[assign['room_id']]
            section = self.sections[assign['section_id']]
            
            # Penalize if room is much larger than needed
            utilization = section.num_students / room.capacity
            if utilization < 0.5:  # Room is less than 50% utilized
                penalty += (0.5 - utilization)
        
        return penalty
    
    def _crossover(self, ind1: creator.Individual, ind2: creator.Individual) -> Tuple:
        """Custom crossover operation"""
        # Single point crossover
        size = min(len(ind1), len(ind2))
        if size > 1:
            cxpoint = random.randint(1, size - 1)
            ind1[cxpoint:], ind2[cxpoint:] = ind2[cxpoint:].copy(), ind1[cxpoint:].copy()
        
        return ind1, ind2
    
    def _mutate(self, individual: creator.Individual) -> Tuple:
        """Custom mutation operation"""
        if len(individual) == 0:
            return (individual,)
        
        # Randomly select a class to mutate
        idx = random.randint(0, len(individual) - 1)
        current = individual[idx]
        
        # Find valid alternative assignments for the same course-section
        valid_alternatives = [
            a for a in self.all_assignments
            if a['course_id'] == current['course_id'] 
            and a['section_id'] == current['section_id']
        ]
        
        if valid_alternatives:
            individual[idx] = random.choice(valid_alternatives).copy()
        
        return (individual,)
    
    def generate_timetable(
        self,
        population_size: int = 100,
        generations: int = 200,
        crossover_prob: float = 0.7,
        mutation_prob: float = 0.2
    ) -> Timetable:
        """
        Generate optimized timetable using Genetic Algorithm
        
        Args:
            population_size: Number of individuals in population
            generations: Number of generations to evolve
            crossover_prob: Probability of crossover
            mutation_prob: Probability of mutation
        
        Returns:
            Optimized timetable
        """
        # Initialize population
        population = self.toolbox.population(n=population_size)
        
        # Statistics
        stats = tools.Statistics(lambda ind: ind.fitness.values)
        stats.register("avg", lambda x: sum([v[0] for v in x]) / len(x))
        stats.register("max", lambda x: max([v[0] for v in x]))
        
        # Run genetic algorithm
        population, logbook = algorithms.eaSimple(
            population,
            self.toolbox,
            cxpb=crossover_prob,
            mutpb=mutation_prob,
            ngen=generations,
            stats=stats,
            verbose=False
        )
        
        # Get best individual
        best_individual = tools.selBest(population, k=1)[0]
        
        # Convert to ScheduledClass format
        scheduled_classes = []
        for assign in best_individual:
            course = self.courses[assign['course_id']]
            faculty = self.faculty[assign['faculty_id']]
            room = self.rooms[assign['room_id']]
            
            scheduled_classes.append(ScheduledClass(
                course_id=assign['course_id'],
                course_code=course.code,
                course_name=course.name,
                section_id=assign['section_id'],
                faculty_id=assign['faculty_id'],
                faculty_name=faculty.name,
                room_id=assign['room_id'],
                room_name=room.name,
                day=assign['day'],
                time=assign['time']
            ))
        
        fitness_score = best_individual.fitness.values[0]
        conflicts = self._count_conflicts(best_individual)
        
        return Timetable(
            schedule=scheduled_classes,
            fitness_score=fitness_score,
            conflicts=conflicts
        )


def generate_timetable(
    departments: List[Department],
    sections: List[Section],
    faculty: List[Faculty],
    rooms: List[Room],
    courses: List[Course]
) -> Timetable:
    """Main function to generate timetable using GA"""
    scheduler = TimetableScheduler(departments, sections, faculty, rooms, courses)
    return scheduler.generate_timetable()
