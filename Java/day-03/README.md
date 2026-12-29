# Day 03 — Methods, Classes, Objects and Encapsulation

**Status:** Completed  
**Duration:** 2 hours  
**Prerequisite:** Day 1 — Java foundations; Day 2 — variables, data types and operators  
**Practical domain:** Customer and employee management

## Learning objectives

By the end of Day 3, you should be able to:

1. Define methods and explain parameters, arguments and return types.
2. Distinguish static methods from instance methods.
3. Explain and implement method overloading.
4. Explain constructors, object creation and the `this` keyword.
5. Distinguish a class from an object.
6. Apply encapsulation using private fields, getters, setters and validation.
7. Give concise, technically accurate interview answers.

---

## 1. Methods

A **method** is a named block of code inside a class that performs a specific task. Methods help organize logic and reuse behaviour.

```java
public class Main {

    static void greet(String name) {
        System.out.println("Hello " + name);
    }

    public static void main(String[] args) {
        greet("Amar");
        greet("Rahul");
    }
}
```

Output:

```text
Hello Amar
Hello Rahul
```

### Method structure

```java
public static int add(int a, int b) {
    return a + b;
}
```

| Part | Meaning |
|---|---|
| `public` | Access modifier |
| `static` | Belongs to the class |
| `int` | Return type |
| `add` | Method name |
| `int a, int b` | Parameters |
| `return a + b` | Returns the result |

A method can return a value (`int`, `String`, `boolean`, etc.) or use `void` when it returns no value.

### Parameters vs arguments

```java
static void greet(String name) { // name is a parameter
    System.out.println("Hello " + name);
}

greet("Amar"); // "Amar" is an argument
```

**Interview answer:** A parameter is a variable declared in a method definition. An argument is the actual value supplied when the method is called.

### Return value vs void

```java
static void printMessage() {
    System.out.println("Welcome");
}

static int getAge() {
    return 35;
}

int age = getAge();
```

- `void`: the method does not return a value.
- `int`: the method must return an integer value on every normally completing path.

---

## 2. Static vs instance methods

A **static method** belongs to the class. An **instance method** belongs to an object.

### Static method

```java
class Greeting {
    static void sayHello() {
        System.out.println("Hello");
    }

    public static void main(String[] args) {
        Greeting.sayHello(); // class name
        sayHello();          // same class: direct call
    }
}
```

### Instance (non-static) method

```java
class Greeting {
    void sayHello() {
        System.out.println("Hello");
    }

    public static void main(String[] args) {
        Greeting greeting = new Greeting();
        greeting.sayHello(); // object reference
    }
}
```

| Static | Instance (non-static) |
|---|---|
| Associated with the class | Associated with an object |
| No object is required to call it | Call it through an object |
| Cannot directly use instance fields/methods without an object | Can directly access instance members of the current object |
| Common for class-level utility behaviour | Common for behaviour using object state |

**Interview answer:** A static method belongs to the class and can be called without creating an instance. An instance method is associated with an object and is called through an object reference.

**Important:** Static methods do not automatically make data global, and instance methods are not required to be called only from `main`; they can be called by any code that has an appropriate object reference.

---

## 3. Method overloading

**Method overloading** means defining methods with the same name but different parameter lists in the same class. It is an example of compile-time (static) polymorphism.

Overloading can differ by:
- Number of parameters.
- Parameter types.
- Order of parameter types.

```java
public class Calculator {

    int add(int a, int b) {
        return a + b;
    }

    int add(int a, int b, int c) {
        return a + b + c;
    }

    double add(double a, double b) {
        return a + b;
    }

    public static void main(String[] args) {
        Calculator calc = new Calculator();

        System.out.println(calc.add(10, 20));       // 30
        System.out.println(calc.add(10, 20, 30));   // 60
        System.out.println(calc.add(10.5, 20.5));   // 31.0
    }
}
```

### Overloading rule to remember

Changing **only the return type** does not overload a method:

```java
int add(int a, int b) { return a + b; }
// double add(int a, int b) { return a + b; } // invalid overload
```

**Interview answer:** Method overloading allows multiple methods to share a name when their parameter lists differ. The compiler selects the applicable overload based on the arguments at the call site.

---

## 4. Constructors and object creation

A **constructor** is a special class member used to initialize a new object. Its name matches the class name and it has no return type—not even `void`.

```java
public class Customer {
    String name;
    int age;

    Customer(String name, int age) {
        this.name = name;
        this.age = age;
    }

    public static void main(String[] args) {
        Customer customer = new Customer("Amar", 35);
        System.out.println(customer.name);
        System.out.println(customer.age);
    }
}
```

### Understand object creation

```java
Customer customer = new Customer("Amar", 35);
```

| Part | Meaning |
|---|---|
| `Customer` | Class / reference type |
| `customer` | Reference variable |
| `new` | Operator that creates an object |
| `Customer("Amar", 35)` | Constructor invocation |

**Important:** The `new` operator creates the object; the constructor initializes it. Do not say that `new` is the constructor.

### Constructor types

**No-argument constructor:**

```java
Customer() {
    name = "Unknown";
    age = 0;
}
```

**Parameterized constructor:**

```java
Customer(String name, int age) {
    this.name = name;
    this.age = age;
}
```

If a class declares **no constructor at all**, the compiler provides a default no-argument constructor. If you declare any constructor, the compiler does not add that default constructor for you.

### Constructor overloading

Like methods, constructors can be overloaded by using different parameter lists:

```java
class Customer {
    String name;
    int age;

    Customer() {
        this("Unknown", 0);
    }

    Customer(String name) {
        this(name, 0);
    }

    Customer(String name, int age) {
        this.name = name;
        this.age = age;
    }
}
```

`this(...)` calls another constructor in the same class. It must be the first statement in the constructor.

---

## 5. The `this` keyword

`this` refers to the **current object**.

It is commonly used to distinguish an instance field from a constructor or method parameter with the same name:

```java
class Employee {
    private String name;

    Employee(String name) {
        this.name = name;
    }
}
```

- `this.name`: the current object's instance field.
- `name`: the constructor parameter.

Other uses include calling another constructor with `this(...)` and passing or returning the current object.

**Interview answer:** The `this` keyword is a reference to the current object. It is often used to resolve naming conflicts between instance fields and parameters.

---

## 6. Classes and objects

A **class** defines the state (fields) and behaviour (methods) that its objects can have. An **object** is a runtime instance of a class.

```java
class Customer {
    String name;

    void display() {
        System.out.println(name);
    }

    public static void main(String[] args) {
        Customer first = new Customer();
        Customer second = new Customer();

        first.name = "Amar";
        second.name = "Rahul";

        first.display();  // Amar
        second.display(); // Rahul
    }
}
```

Each object has its own instance fields. The two references above refer to two different Customer objects.

**Interview answer:** A class is a blueprint or type; an object is an instance created from that class.

---

## 7. Encapsulation: private fields, getters and setters

**Encapsulation** combines state and behaviour inside a class and controls access to its internal state. A common implementation is to make fields `private` and expose public methods for controlled reading or updating.

```java
public class Employee {
    private String name;
    private double salary;

    public Employee(String name, double salary) {
        if (salary <= 0) {
            throw new IllegalArgumentException("Salary must be positive");
        }
        this.name = name;
        this.salary = salary;
    }

    public double getSalary() {
        return salary;
    }

    public void setSalary(double salary) {
        if (salary <= 0) {
            throw new IllegalArgumentException("Salary must be positive");
        }
        this.salary = salary;
    }

    public void display() {
        System.out.println(name + " - " + salary);
    }
}
```

Usage:

```java
Employee employee = new Employee("Alice", 50000);

double currentSalary = employee.getSalary();
employee.setSalary(55000);

employee.display();
```

### Getter vs setter

| Method | Purpose |
|---|---|
| Getter, e.g. `getSalary()` | Reads and returns a field value |
| Setter, e.g. `setSalary(value)` | Validates and updates a field value |

**Why validate in both constructor and setter?** Both are ways data can enter the object. Validation protects the class invariant regardless of how the object is initialized or updated.

**Interview answer:** Encapsulation protects an object's internal state by restricting direct field access and exposing controlled operations, such as getters and validated setters.

---

## 8. Four pillars of OOP — quick interview view

| Pillar | Meaning | Typical Java mechanism |
|---|---|---|
| Encapsulation | Protect and control access to state | `private` fields, methods |
| Inheritance | Derive a class from another class | `extends` |
| Polymorphism | One contract/reference, different implementations | Overriding, interfaces |
| Abstraction | Expose essential behaviour and hide implementation details | Interfaces, abstract classes |

Day 3 introduces classes, objects and encapsulation. Inheritance, overriding, runtime polymorphism, interfaces and abstract classes are covered in the next OOP lesson.

---

## 9. Interview quick revision

1. **What is a method?** A named block of code that performs a task and can be called to reuse behaviour.
2. **Parameter vs argument?** A parameter is declared in a method definition; an argument is supplied at the call site.
3. **What does `void` mean?** The method does not return a value.
4. **Static vs instance method?** Static belongs to the class; an instance method is called on an object.
5. **What is overloading?** Same method name with different parameter lists.
6. **Can return type alone overload a method?** No.
7. **What is a constructor?** A special class member used to initialize a new object; it has the class name and no return type.
8. **What does `new` do?** Creates an object; the constructor is invoked as part of object creation.
9. **What is `this`?** A reference to the current object.
10. **Class vs object?** A class is a type/blueprint; an object is an instance.
11. **What is encapsulation?** Restricting direct access to internal state and exposing controlled operations.
12. **Can constructors be overloaded?** Yes, by declaring different parameter lists.

---

## 10. Practice checklist

- [ ] Write a method that accepts two integers and returns their sum.
- [ ] Write a static method and an instance method; call each correctly.
- [ ] Overload `add()` for two integers, three integers and two doubles.
- [ ] Create a Customer class with a parameterized constructor.
- [ ] Create two objects with different field values.
- [ ] Use `this` to distinguish a field from a constructor parameter.
- [ ] Create an Employee class with private fields, a getter and a validated setter.
- [ ] Explain each code example aloud as an interview answer.

## Day 3 completion summary

**Completed:** Methods, parameters and arguments, return types, static vs instance methods, method overloading, constructors, constructor overloading, `this`, classes, objects and encapsulation basics.

**Code review takeaway:** Keep business logic separate from printing, validate data at object boundaries, and make fields private when the class must control its state.

**Next lesson:** Day 4 — Inheritance, method overriding, `super`, runtime polymorphism, abstract classes and interfaces.
