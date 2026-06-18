class Person():
  def __init__(self, name, age, country):
    self.name = name
    self.age = age
    self.country = country
  def description(self):
    print("%s is %d years old and he is from %s." %(self.name, self.age, self.country))

# Khởi tạo nhanh
>>> person1 = Person("Rui", 25, "Portugal")
>>> person1.description()